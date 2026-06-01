"""Word 文档解析服务 — .docx / .doc → 纯文本."""

from __future__ import annotations

import asyncio
from pathlib import Path

from app.agent.base import BaseTool, ToolResult
from app.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

SUPPORTED_EXTENSIONS = {".docx", ".doc"}
MAX_FILE_SIZE_MB = 5


class WordParserTool(BaseTool):
    name = "word_parser"
    description = "解析 .docx/.doc 文件为纯文本"

    async def execute(self, file_path: str = "", **kwargs) -> ToolResult:
        """解析 Word 文件并返回纯文本。

        Args:
            file_path: Word 文件的临时路径

        Returns:
            ToolResult(success=True, data={"raw_text": str})
        """
        path = Path(file_path)
        ext = path.suffix.lower()

        if ext not in SUPPORTED_EXTENSIONS:
            return ToolResult(
                success=False,
                error=f"不支持的文件类型: {ext}，仅支持 {', '.join(SUPPORTED_EXTENSIONS)}",
            )

        try:
            text = await asyncio.wait_for(
                asyncio.to_thread(self._parse_blocking, path, ext),
                timeout=settings.PARSE_TIMEOUT_SECONDS,
            )

            text = text.strip()
            if not text:
                return ToolResult(success=False, error="文件内容为空，无法提取文本")

            return ToolResult(
                success=True,
                data={"raw_text": text},
                metadata={"file_name": path.name, "text_length": len(text)},
            )
        except Exception as e:
            logger.error("word_parse_failed", file=str(path), error=str(e))
            return ToolResult(success=False, error=f"文件解析失败: {e}")

    def _parse_blocking(self, path: Path, ext: str) -> str:
        if ext == ".docx":
            return self._parse_docx(path)
        if ext == ".doc":
            return self._parse_doc(path)
        raise ValueError(f"不支持的文件类型: {ext}")

    def _parse_docx(self, path: Path) -> str:
        """使用 python-docx 解析 .docx 文件."""
        from docx import Document

        doc = Document(str(path))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        return "\n".join(paragraphs)

    def _parse_doc(self, path: Path) -> str:
        """解析 .doc 文件 (尝试 antiword / textract 回退)."""
        # .doc 是旧格式，python-docx 不支持。尝试多种方式解析。
        import subprocess
        import sys

        # 方式 1: 尝试 antiword (Linux/Mac)
        try:
            result = subprocess.run(
                ["antiword", str(path)],
                capture_output=True,
                text=True,
                timeout=30,
            )
            if result.returncode == 0 and result.stdout.strip():
                return result.stdout
        except (FileNotFoundError, subprocess.TimeoutExpired):
            pass

        # 方式 2: 尝试 textract
        try:
            import textract

            text = textract.process(str(path)).decode("utf-8")
            if text.strip():
                return text
        except Exception:
            pass

        # 方式 3: 尝试用 LibreOffice 转换 (跨平台)
        try:
            import tempfile

            with tempfile.TemporaryDirectory() as tmpdir:
                result = subprocess.run(
                    [
                        "libreoffice",
                        "--headless",
                        "--convert-to",
                        "docx",
                        "--outdir",
                        tmpdir,
                        str(path),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=60,
                )
                if result.returncode == 0:
                    converted = list(Path(tmpdir).glob("*.docx"))
                    if converted:
                        return self._parse_docx(converted[0])
        except (FileNotFoundError, subprocess.TimeoutExpired):
            pass

        raise RuntimeError(
            "无法解析 .doc 文件。请安装 antiword、textract 或 LibreOffice，"
            "或将文件转换为 .docx 格式后重试。"
        )
