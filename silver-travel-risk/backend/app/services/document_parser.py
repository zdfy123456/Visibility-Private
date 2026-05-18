"""文件解析服务 — .docx / .pdf → 纯文本, 支持 OCR 回退."""

from pathlib import Path

from app.agent.base import BaseTool, ToolResult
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
            if ext == ".docx":
                text = self._parse_docx(path)
            elif ext == ".pdf":
                text, metadata = self._parse_pdf(path, use_ocr=use_ocr)
            else:
                return ToolResult(success=False, error=f"不支持的文件类型: {ext}")

            return ToolResult(
                success=True,
                data={"raw_text": text},
                metadata=metadata,
            )
        except Exception as e:
            logger.error("document_parse_failed", file=file_path, error=str(e))
            return ToolResult(success=False, error=str(e))

    def _parse_docx(self, path: Path) -> str:
        from docx import Document

        doc = Document(str(path))
        return "\n".join(p.text for p in doc.paragraphs)

    def _parse_pdf(self, path: Path, use_ocr: bool = True) -> tuple[str, dict]:
        """解析 PDF: 优先 pdfplumber, 文本过短则 OCR 回退."""
        import pdfplumber

        metadata: dict = {"ocr_used": False}

        with pdfplumber.open(str(path)) as pdf:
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
            from pdf2image import convert_from_path
            import pytesseract

            texts = []
            # 逐页处理以避免大 PDF 全量内存加载
            page_num = 1
            while True:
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
