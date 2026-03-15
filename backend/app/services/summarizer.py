from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any, Dict

import requests


class SummarizationError(Exception):
    """Raised when the LLM summarization service fails."""


SYSTEM_PROMPT = (
    "You are an expert document analyst.\n"
    "Summarize the following document clearly and concisely.\n\n"
    "Requirements:\n"
    "* Capture the key ideas\n"
    "* Keep the summary under 200 words\n"
    "* Maintain factual accuracy\n"
    "* Use simple readable language\n\n"
    "Return only the summary text."
)


@dataclass
class SummarizationConfig:
    """
    Configuration values for the summarization service.
    """

    base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    model: str = os.getenv("OLLAMA_MODEL", "llama3:8b")
    max_input_chars: int = 16_000


class SummarizationService:
    """
    Service responsible for calling the Ollama LLM to summarize text.
    """

    def __init__(self, config: SummarizationConfig | None = None) -> None:
        self.config = config or SummarizationConfig()

    def summarize(self, text: str, style: str = "executive_summary") -> str:
        """
        Summarize the provided text using an LLM.

        :param text: Cleaned document text.
        :raises SummarizationError: When the LLM call fails.
        """
        if not text.strip():
            raise SummarizationError("Document text is empty after parsing.")

        truncated_text = text[: self.config.max_input_chars]

        style_instructions = {
            "bullet_points": (
                "Return the summary as 5–10 concise bullet points. "
                "Use clear, scannable bullets that capture the main ideas."
            ),
            "executive_summary": (
                "Write an executive summary suitable for a busy decision-maker. "
                "Focus on high-level insights, key takeaways, and implications."
            ),
            "detailed": (
                "Provide a more detailed summary that walks through the main sections "
                "and arguments of the document while remaining under 300 words."
            ),
        }

        style_key = style if style in style_instructions else "executive_summary"
        style_text = style_instructions[style_key]

        prompt = (
            f"{SYSTEM_PROMPT}\n\n"
            f"Summary style: {style_key}.\n"
            f"{style_text}\n\n"
            f"Document:\n{truncated_text}"
        )

        payload: Dict[str, Any] = {
            "model": self.config.model,
            "prompt": prompt,
            "stream": False,
        }

        try:
            response = requests.post(
                f"{self.config.base_url.rstrip('/')}/api/generate",
                json=payload,
                timeout=60,
            )
        except Exception as exc:  # pragma: no cover - external dependency
            raise SummarizationError(
                "Failed to reach the Ollama server. "
                "Ensure it is running and accessible."
            ) from exc

        if response.status_code != 200:
            raise SummarizationError(
                f"Ollama returned a non-200 status code: {response.status_code}"
            )

        try:
            data = response.json()
            summary = str(data.get("response", "")).strip()
        except Exception as exc:  # pragma: no cover - defensive
            raise SummarizationError(
                "Received an unexpected response format from Ollama."
            ) from exc

        if not summary:
            raise SummarizationError(
                "Ollama did not return any summary text. Please try again."
            )

        return summary

