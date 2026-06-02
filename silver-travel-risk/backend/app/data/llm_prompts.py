"""LLM 提示词模板 — 从 prompts/ 目录加载，支持版本切换。

模块化 Prompt 文件位于项目根目录 prompts/ 下。
PromptLoader 支持 v1/v2 版本切换，由 agent_config.yaml 中的 prompt_version 控制。

用法:
    loader = PromptLoader(version="v2")
    system = loader.load_text("llm_extractor/system.md", section="prompt")
    extraction = loader.load_template("llm_extractor/extraction.md")
    few_shots = loader.load_all_few_shots()
    semantic = loader.load_template("semantic_check.md")
"""

import json
from pathlib import Path
from typing import Any

# prompts/ 目录相对于项目根目录的路径
# 从 backend/app/data/ 向上 5 级到项目根目录 (银发AI项目/), 再进入 prompts/
# 同时兼容 4 级向上 (silver-travel-risk/prompts/) 的旧路径
_PROMPTS_ROOT = Path(__file__).resolve().parent.parent.parent.parent.parent / "prompts"
if not _PROMPTS_ROOT.exists():
    _PROMPTS_ROOT = Path(__file__).resolve().parent.parent.parent.parent / "prompts"

# 已知的 few-shot 场景
_KNOWN_FEW_SHOT_SCENARIOS = [
    "high_plateau",
    "cruise",
    "hot_spring",
    "trekking",
    "city_sightseeing",
]


class PromptLoader:
    """从 prompts/ 目录加载 LLM 提示词模板，支持版本切换。

    version="v1"  → 加载 prompts/ 下的文件（向后兼容）
    version="v2"  → 加载 prompts/v2/ 下的文件，对 v2 独有的文件直接从 v2/ 加载
    """

    def __init__(self, root: Path | None = None, version: str = "v1"):
        self.root = root or _PROMPTS_ROOT
        self.version = version
        self._v2_root = self.root / "v2"

    def _resolve_path(self, relative_path: str) -> Path:
        """解析文件路径，v2 版本优先从 v2/ 子目录加载。"""
        if self.version == "v2":
            v2_path = self._v2_root / relative_path
            if v2_path.exists():
                return v2_path
            # 回退到 v1 路径
            fallback = self.root / relative_path
            if fallback.exists():
                return fallback
            raise FileNotFoundError(
                f"Prompt 文件不存在 (v2→{v2_path}, v1→{fallback}): {relative_path}"
            )
        return self.root / relative_path

    def _read_file(self, relative_path: str) -> str:
        path = self._resolve_path(relative_path)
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

    def load_json_data(self, relative_path: str) -> dict[str, Any]:
        """加载 JSON 数据文件（如 few_shot 示例）。"""
        content = self._read_file(relative_path)
        data = json.loads(content)
        return data if isinstance(data, dict) else {}

    def load_all_few_shots(self) -> list[dict[str, Any]]:
        """加载 v2 所有场景的 few-shot 示例。

        Returns:
            list of dict, 每个 dict 包含 scenario/trip_type/example 等字段
        """
        shots = []
        if self.version == "v2":
            for scenario in _KNOWN_FEW_SHOT_SCENARIOS:
                try:
                    data = self.load_json_data(f"few_shots/{scenario}.json")
                    shots.append(data)
                except FileNotFoundError:
                    continue
        else:
            # v1: 单个示例
            try:
                data = self.load_json_data("llm_extractor/few_shot.json")
                shots.append(data)
            except FileNotFoundError:
                pass
        return shots

    def get_few_shot_by_trip_type(self, trip_type: str) -> dict[str, Any] | None:
        """按行程类型获取匹配的 few-shot 示例。"""
        shots = self.load_all_few_shots()
        for shot in shots:
            if shot.get("trip_type") == trip_type:
                return shot
        return None

    def build_few_shot_context(self, trip_type_hint: str | None = None) -> str:
        """构建 few-shot 上下文字符串，用于注入 extraction prompt。

        优先使用匹配的 trip_type 示例，否则使用所有示例的摘要。
        """
        if trip_type_hint:
            matched = self.get_few_shot_by_trip_type(trip_type_hint)
            if matched:
                return json.dumps(matched["example"], ensure_ascii=False, indent=2)

        all_shots = self.load_all_few_shots()
        if not all_shots:
            return "无参考示例"

        lines = []
        for shot in all_shots:
            lines.append(f"## {shot.get('scenario', '未知场景')} ({shot.get('trip_type', 'unknown')})")
            lines.append(json.dumps(shot["example"], ensure_ascii=False, indent=2))
            lines.append("")
        return "\n".join(lines)


# ── 版本感知的加载器 ────────────────────────────────────────

_current_version: str = "v1"
_loader: PromptLoader | None = None


def set_prompt_version(version: str) -> None:
    """切换 prompt 版本（由 agent_config 初始化时调用）。"""
    global _current_version, _loader
    _current_version = version
    _loader = PromptLoader(version=version)
    # 清空惰性缓存
    _invalidate_cache()


def get_prompt_version() -> str:
    return _current_version


def get_loader() -> PromptLoader:
    global _loader
    if _loader is None:
        _loader = PromptLoader(version=_current_version)
    return _loader


def _invalidate_cache() -> None:
    global _SYSTEM_PROMPT, _EXTRACTION_PROMPT, _FEW_SHOT_EXAMPLE, _FEW_SHOTS
    _SYSTEM_PROMPT = None
    _EXTRACTION_PROMPT = None
    _FEW_SHOT_EXAMPLE = None
    _FEW_SHOTS = None


# ── 惰性加载函数 ────────────────────────────────────────────

def _load_system_prompt() -> str:
    return get_loader().load_text("llm_extractor/system.md")


def _load_extraction_prompt() -> str:
    return get_loader().load_template("llm_extractor/extraction.md")


def _load_few_shot_example() -> dict[str, Any]:
    shots = get_loader().load_all_few_shots()
    return shots[0] if shots else {}


def _load_semantic_check_prompt() -> str:
    return get_loader().load_template("semantic_check.md")


def _load_contradiction_handling_prompt() -> str:
    return get_loader().load_template("contradiction_handling.md")


# 惰性加载缓存
_SYSTEM_PROMPT: str | None = None
_EXTRACTION_PROMPT: str | None = None
_FEW_SHOT_EXAMPLE: dict[str, Any] | None = None
_FEW_SHOTS: list[dict[str, Any]] | None = None
_SEMANTIC_CHECK_PROMPT: str | None = None
_CONTRADICTION_HANDLING_PROMPT: str | None = None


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


def get_few_shot_example() -> dict[str, Any]:
    global _FEW_SHOT_EXAMPLE
    if _FEW_SHOT_EXAMPLE is None:
        _FEW_SHOT_EXAMPLE = _load_few_shot_example()
    return _FEW_SHOT_EXAMPLE


def get_all_few_shots() -> list[dict[str, Any]]:
    global _FEW_SHOTS
    if _FEW_SHOTS is None:
        _FEW_SHOTS = get_loader().load_all_few_shots()
    return _FEW_SHOTS


def get_semantic_check_prompt() -> str:
    global _SEMANTIC_CHECK_PROMPT
    if _SEMANTIC_CHECK_PROMPT is None:
        _SEMANTIC_CHECK_PROMPT = _load_semantic_check_prompt()
    return _SEMANTIC_CHECK_PROMPT


def get_contradiction_handling_prompt() -> str:
    global _CONTRADICTION_HANDLING_PROMPT
    if _CONTRADICTION_HANDLING_PROMPT is None:
        _CONTRADICTION_HANDLING_PROMPT = _load_contradiction_handling_prompt()
    return _CONTRADICTION_HANDLING_PROMPT


def __getattr__(name: str) -> Any:
    """惰性加载模块级变量，保持 `from llm_prompts import SYSTEM_PROMPT` 兼容。"""
    if name == "SYSTEM_PROMPT":
        return get_system_prompt()
    if name == "EXTRACTION_PROMPT":
        return get_extraction_prompt()
    if name == "FEW_SHOT_EXAMPLE":
        return get_few_shot_example()
    if name == "FEW_SHOTS":
        return get_all_few_shots()
    if name == "SEMANTIC_CHECK_PROMPT":
        return get_semantic_check_prompt()
    if name == "CONTRADICTION_HANDLING_PROMPT":
        return get_contradiction_handling_prompt()
    raise AttributeError(f"module 'llm_prompts' has no attribute {name!r}")
