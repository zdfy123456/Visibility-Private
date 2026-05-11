"""文件解析服务 — .docx / .pdf → 纯文本."""

from pathlib import Path

from app.agent.base import BaseTool, ToolResult


class DocumentParserTool(BaseTool):
    name = "document_parser"
    description = "解析 .docx/.pdf 文件为纯文本"

    async def execute(self, file_path: str = "", **kwargs) -> ToolResult:
        path = Path(file_path)
        ext = path.suffix.lower()
        try:
            if ext == ".docx":
                text = self._parse_docx(path)
            elif ext == ".pdf":
                text = self._parse_pdf(path)
            else:
                return ToolResult(success=False, error=f"不支持的文件类型: {ext}")
            return ToolResult(success=True, data={"raw_text": text})
        except Exception as e:
            return ToolResult(success=False, error=str(e))

    def _parse_docx(self, path: Path) -> str:
        from docx import Document
        doc = Document(str(path))
        return "\n".join(p.text for p in doc.paragraphs)

    def _parse_pdf(self, path: Path) -> str:
        import pdfplumber
        with pdfplumber.open(str(path)) as pdf:
            return "\n".join(
                page.extract_text() or "" for page in pdf.pages
            )
