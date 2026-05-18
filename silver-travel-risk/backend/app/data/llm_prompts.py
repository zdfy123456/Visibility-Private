"""LLM 提示词模板 — 从 prompts/ 目录加载。

模块化 Prompt 文件位于项目根目录 prompts/ 下，
本模块提供 PromptLoader 统一加载接口，并保持原有变量名向后兼容。
"""

import json
from pathlib import Path
from functools import lru_cache

# prompts/ 目录相对于项目根目录的路径
_PROMPTS_ROOT = Path(__file__).resolve().parent.parent.parent.parent / "prompts"


class PromptLoader:
    """从 prompts/ 目录加载 LLM 提示词模板。

    用法:
        loader = PromptLoader()
        system = loader.load_text("llm_extractor/system.md", section="prompt")
        extraction = loader.load_template("llm_extractor/extraction.md")
        few_shot = loader.load_json_data("llm_extractor/few_shot.json")
    """

    def __init__(self, root: Path = None):
        self.root = root or _PROMPTS_ROOT

    def _read_file(self, relative_path: str) -> str:
        path = self.root / relative_path
        if not path.exists():
            raise FileNotFoundError(f"Prompt 文件不存在: {path}")
        return path.read_text(encoding="utf-8")

    def load_text(self, relative_path: str, section: str = "prompt") -> str:
        """加载 Markdown Prompt 文件，提取指定 section 后的文本内容。

        Markdown 文件以 `---` 分隔元数据和 Prompt 正文。
        section="prompt" 返回正文部分（不含元数据头部）。
        section="meta" 返回元数据头部。
        section="all" 返回完整文件内容。
        """
        content = self._read_file(relative_path)
        if section == "all":
            return content

        parts = content.split("---", 2)
        if len(parts) < 3:
            return content

        meta = parts[1].strip()
        body = parts[2].strip()

        if section == "meta":
            return meta
        return body

    def load_template(self, relative_path: str) -> str:
        """加载模板文件（含 {variable} 占位符）。

        模板中 {variable} 占位符由调用方通过 .format() 填充。
        """
        return self.load_text(relative_path, section="prompt")

    def load_json_data(self, relative_path: str) -> dict:
        """加载 JSON 数据文件（如 few_shot 示例）。"""
        content = self._read_file(relative_path)
        return json.loads(content)


_loader: PromptLoader = None


def get_loader() -> PromptLoader:
    global _loader
    if _loader is None:
        _loader = PromptLoader()
    return _loader


def _load_system_prompt() -> str:
    return get_loader().load_text("llm_extractor/system.md")


def _load_extraction_prompt() -> str:
    return get_loader().load_template("llm_extractor/extraction.md")


def _load_few_shot_example() -> dict:
    return get_loader().load_json_data("llm_extractor/few_shot.json")


# 惰性加载缓存
_SYSTEM_PROMPT: str = None
_EXTRACTION_PROMPT: str = None
_FEW_SHOT_EXAMPLE: dict = None


def get_system_prompt() -> str:
    global _SYSTEM_PROMPT
    if _SYSTEM_PROMPT is None:
        _SYSTEM_PROMPT = _load_system_prompt()
    return _SYSTEM_PROMPT


def get_extraction_prompt() -> str:
    global _EXTRACTION_PROMPT
    if _EXTRACTION_PROMPT is None:
        _EXTRACTION_PROMPT = _load_extraction_prompt()
    return _EXTRACTION_PROMPT


def get_few_shot_example() -> dict:
    global _FEW_SHOT_EXAMPLE
    if _FEW_SHOT_EXAMPLE is None:
        _FEW_SHOT_EXAMPLE = _load_few_shot_example()
    return _FEW_SHOT_EXAMPLE


def __getattr__(name):
    """惰性加载模块级变量，保持 `from llm_prompts import SYSTEM_PROMPT` 兼容。"""
    if name == "SYSTEM_PROMPT":
        return get_system_prompt()
    if name == "EXTRACTION_PROMPT":
        return get_extraction_prompt()
    if name == "FEW_SHOT_EXAMPLE":
        return get_few_shot_example()
    raise AttributeError(f"module 'llm_prompts' has no attribute {name!r}")
