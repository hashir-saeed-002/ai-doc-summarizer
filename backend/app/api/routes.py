from typing import Any

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from app.models.schemas import SummaryResponse
from app.services.document_parser import DocumentParser, UnsupportedFileTypeError
from app.services.summarizer import SummarizationService, SummarizationError


router = APIRouter()

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_CONTENT_TYPES = {"application/pdf", "text/plain"}


@router.post(
    "/summarize",
    response_model=SummaryResponse,
    status_code=status.HTTP_200_OK,
    summary="Summarize an uploaded document",
)
async def summarize_document(
    file: UploadFile = File(...),
    style: str = Form("executive_summary"),
) -> Any:
    """
    Accept a document file, extract its text, send it to the LLM summarization
    service, and return a concise summary with metadata.
    """
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Please upload a PDF or plain text file.",
        )

    file_bytes = await file.read()

    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Maximum allowed size is 5 MB.",
        )

    parser = DocumentParser()
    summarizer = SummarizationService()

    try:
        text = parser.extract_text(file_bytes=file_bytes, filename=file.filename or "")
    except UnsupportedFileTypeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to parse the uploaded document.",
        ) from exc

    try:
        summary = summarizer.summarize(text, style=style)
    except SummarizationError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unexpected error while generating summary.",
        ) from exc

    word_count = len(text.split())
    summary_length = len(summary.split())

    return SummaryResponse(
        summary=summary,
        word_count=word_count,
        summary_length=summary_length,
    )

