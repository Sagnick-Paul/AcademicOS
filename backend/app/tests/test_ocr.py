"""Tests for OCR engines."""
from __future__ import annotations

import pytest
from pathlib import Path
from unittest.mock import MagicMock, patch
from app.processing.extractors.ocr import TesseractOCREngine, StubOCREngine

@pytest.mark.asyncio
async def test_stub_ocr_engine() -> None:
    """Verify the stub engine returns predictable placeholder text."""
    engine = StubOCREngine()
    img_path = Path("test_image.png")
    text = await engine.extract_text(img_path)
    assert "[OCR Stub Text extracted from test_image.png]" in text

@pytest.mark.asyncio
async def test_tesseract_ocr_engine_success() -> None:
    """Verify Tesseract engine calls the wrapper and returns text."""
    engine = TesseractOCREngine()
    img_path = Path("test_image.png")

    # Mock pytesseract.image_to_string to avoid needing Tesseract installed for unit tests
    with patch("pytesseract.image_to_string") as mock_ocr:
        mock_ocr.return_value = "Extracted OCR text"
        # Mock PIL Image.open to avoid needing a real file
        with patch("PIL.Image.open") as mock_open:
            mock_open.return_value.__enter__.return_value = MagicMock()

            text = await engine.extract_text(img_path)
            assert text == "Extracted OCR text"
            mock_ocr.assert_called_once()

@pytest.mark.asyncio
async def test_tesseract_ocr_engine_failure() -> None:
    """Verify Tesseract engine handles exceptions gracefully."""
    engine = TesseractOCREngine()
    img_path = Path("test_image.png")

    with patch("pytesseract.image_to_string", side_effect=Exception("Tesseract not found")):
        with patch("PIL.Image.open") as mock_open:
            mock_open.return_value.__enter__.return_value = MagicMock()

            text = await engine.extract_text(img_path)
            assert "[OCR Error: Tesseract not found]" in text
