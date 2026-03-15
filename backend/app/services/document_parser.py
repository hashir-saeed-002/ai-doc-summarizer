from __future__ import annotations

import io
from typing import Protocol

import pdfplumber


class UnsupportedFileTypeError(Exception):
    """Raised when the uploaded file type is not supported for parsing."""


class DocumentParserBackend(Protocol):
    """
    Protocol for document parser backends.
    Allows for easier testing and future extension.
    """

    def parse_pdf(self, file_bytes: bytes) -> str:
        ...

    def parse_text(self, file_bytes: bytes) -> str:
        ...


class DefaultDocumentParserBackend:
    """
    Default implementation using pdfplumber for PDF parsing.
    """

    def parse_pdf(self, file_bytes: bytes) -> str:
        buffer = io.BytesIO(file_bytes)
        text_chunks: list[str] = []

        # pdfplumber automatically closes the file when used as a context manager
        with pdfplumber.open(buffer) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text() or ""
                text_chunks.append(page_text)

        return "\n".join(text_chunks)

    def parse_text(self, file_bytes: bytes) -> str:
        return file_bytes.decode("utf-8", errors="ignore")


class DocumentParser:
    """
    Service responsible for extracting text from supported document formats.
    """

    def __init__(self, backend: DocumentParserBackend | None = None) -> None:
        self.backend = backend or DefaultDocumentParserBackend()

    def extract_text(self, file_bytes: bytes, filename: str) -> str:
        """
        Extract plain text from the input file bytes.

        :param file_bytes: Raw bytes of the uploaded file.
        :param filename: Original filename, used to infer extension.
        :raises UnsupportedFileTypeError: If the file extension is not supported.
        """
        lowered = filename.lower()

        if lowered.endswith(".pdf"):
            raw_text = self.backend.parse_pdf(file_bytes)
        elif lowered.endswith(".txt"):
            raw_text = self.backend.parse_text(file_bytes)
        else:
            raise UnsupportedFileTypeError(
                "Unsupported file extension. Please upload a .pdf or .txt file."
            )

        # Basic normalization and cleaning of whitespace
        cleaned = " ".join(raw_text.split())
        return cleaned

