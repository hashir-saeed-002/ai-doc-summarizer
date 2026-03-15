from pydantic import BaseModel, Field


class SummaryResponse(BaseModel):
    """
    Response model returned by the /summarize endpoint.
    """

    summary: str = Field(..., description="Generated summary of the document text.")
    word_count: int = Field(
        ...,
        ge=0,
        description="Number of words in the original document.",
    )
    summary_length: int = Field(
        ...,
        ge=0,
        description="Number of words in the generated summary.",
    )

