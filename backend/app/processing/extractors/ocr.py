"""OCR engine abstraction and implementations."""
from __future__ import annotations

import asyncio
from abc import ABC, abstractmethod
from pathlib import Path

import pytesseract
from PIL import Image

class OCREngine(ABC):
    """Abstract interface for OCR engines (e.g. PaddleOCR, Tesseract)."""

    @abstractmethod
    async def extract_text(self, image_path: Path) -> str:
        """Extract text from an image file."""
        pass

class TesseractOCREngine(OCREngine):
    """OCR engine backed by Tesseract OCR."""

    async def extract_text(self, image_path: Path) -> str:
        """Extract text from an image file using Tesseract."""
        try:
            # pytesseract is a blocking wrapper; run in thread to avoid blocking the loop
            return await asyncio.to_thread(self._run_ocr, image_path)
        except Exception as exc:
            from app.core.logging import get_logger
            logger = get_logger(__name__)
            logger.error("!!! OCR CRITICAL FAILURE (file: %s) !!!\nError: %s", image_path.name, str(exc), exc_info=True)
            return f"[OCR Error: {str(exc)}]"

    def _run_ocr(self, image_path: Path) -> str:
        """Blocking Tesseract call."""
        with Image.open(image_path) as img:
            text = pytesseract.image_to_string(img).strip()
            # Use WARNING level to ensure this is seen even if INFO is filtered
            from app.core.logging import get_logger
            logger = get_logger(__name__)
            logger.warning("!!! OCR DIAGNOSTIC (file: %s) !!!\nTEXT:\n%s\n-------------------", image_path.name, text if text else "[EMPTY RESULT]")
            return text

class StubOCREngine(OCREngine):
    """Default placeholder OCR engine for testing and local runs without deps."""

    async def extract_text(self, image_path: Path) -> str:
        """Simulate OCR extraction from image filename/metadata."""
        # Simple placeholder content to allow pipeline testing
        return f"[OCR Stub Text extracted from {image_path.name}]"
