"""文件解析服务 — .docx / .pdf → 纯文本, 支持 OCR 回退."""

import asyncio
import time
from pathlib import Path

from app.agent.base import BaseTool, ToolResult
from app.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

MIN_TEXT_LENGTH_FOR_OCR_FALLBACK = 50


class DocumentParserTool(BaseTool):
    name = "document_parser"
    description = "解析 .docx/.pdf 文件为纯文本, 支持 OCR 回退"

    async def execute(
        self, file_path: str = "", use_ocr: bool = True, **kwargs
    ) -> ToolResult:
        path = Path(file_path)
        ext = path.suffix.lower()
        metadata: dict = {"ocr_used": False}

        try:
            text, metadata = await asyncio.wait_for(
                asyncio.to_thread(self._parse_blocking, path, ext, use_ocr),
                timeout=settings.PARSE_TIMEOUT_SECONDS,
            )

            return ToolResult(
                success=True,
                data={"raw_text": text},
                metadata=metadata,
            )
        except Exception as e:
            logger.error("document_parse_failed", file=file_path, error=str(e))
            return ToolResult(success=False, error=str(e))

    def _parse_blocking(self, path: Path, ext: str, use_ocr: bool) -> tuple[str, dict]:
        if ext == ".docx":
            return self._parse_docx(path), {"ocr_used": False}
        if ext == ".pdf":
            return self._parse_pdf(path, use_ocr=use_ocr)
        raise ValueError(f"不支持的文件类型: {ext}")

    def _parse_docx(self, path: Path) -> str:
        from docx import Document

        doc = Document(str(path))
        return "\n".join(p.text for p in doc.paragraphs)

    def _parse_pdf(self, path: Path, use_ocr: bool = True) -> tuple[str, dict]:
        """解析 PDF: 优先 pdfplumber, 文本过短则 OCR 回退."""
        import pdfplumber

        metadata: dict = {"ocr_used": False}

        with pdfplumber.open(str(path)) as pdf:
            if len(pdf.pages) > settings.MAX_PDF_PAGES:
                raise ValueError(f"PDF 页数超出上限 {settings.MAX_PDF_PAGES}")
            text = "\n".join(
                page.extract_text() or "" for page in pdf.pages
            )

        text = text.strip()
        if len(text) >= MIN_TEXT_LENGTH_FOR_OCR_FALLBACK or not use_ocr:
            return text, metadata

        logger.info("pdf_text_too_short_falling_back_to_ocr",
                    text_length=len(text), file=path.name)
        ocr_text = self._parse_pdf_ocr(path)
        if ocr_text and len(ocr_text) > len(text):
            metadata["ocr_used"] = True
            metadata["ocr_confidence"] = "unknown"
            return ocr_text, metadata

        return text, metadata

    def _parse_pdf_ocr(self, path: Path) -> str:
        """使用 pytesseract 对扫描件 PDF 进行 OCR (逐页处理，避免全量内存加载)."""
        try:
            import pytesseract
            from pdf2image import convert_from_path

            texts = []
            # 逐页处理以避免大 PDF 全量内存加载
            page_num = 1
            started = time.monotonic()
            while True:
                if page_num > settings.MAX_PDF_PAGES:
                    break
                if time.monotonic() - started > settings.OCR_TIMEOUT_SECONDS:
                    raise TimeoutError("OCR 处理超时")
                try:
                    images = convert_from_path(
                        str(path), dpi=300, first_page=page_num, last_page=page_num
                    )
                except Exception:
                    break
                if not images:
                    break
                page_text = pytesseract.image_to_string(images[0], lang="chi_sim+eng")
                texts.append(page_text)
                page_num += 1
            return "\n".join(texts)
        except ImportError as e:
            logger.warning("ocr_not_available", dependency=str(e))
            return ""
        except Exception as e:
            logger.error("ocr_failed", error=str(e))
            return ""
