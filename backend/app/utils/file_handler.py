from __future__ import annotations

import os
from pathlib import Path
from typing import Iterable

from fastapi import UploadFile


def ensure_directory(path: str | os.PathLike[str]) -> None:
    """
    Ensure that the given directory exists, creating it if necessary.
    """
    Path(path).mkdir(parents=True, exist_ok=True)


def get_file_extension(filename: str) -> str:
    """
    Return the file extension (including the dot) in lowercase.
    """
    return Path(filename).suffix.lower()


def validate_file_extension(filename: str, allowed_extensions: Iterable[str]) -> bool:
    """
    Validate that a filename has one of the allowed extensions.
    """
    return get_file_extension(filename) in {ext.lower() for ext in allowed_extensions}


async def read_upload_file(upload_file: UploadFile) -> bytes:
    """
    Read all bytes from an UploadFile.
    """
    return await upload_file.read()

