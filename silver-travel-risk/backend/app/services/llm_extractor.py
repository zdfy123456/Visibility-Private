"""LLM 结构化提取服务 — raw_text → structured_data.

调用阿里云 DashScope/Qwen，通过 JSON Schema 约束输出格式。
包含：提示词构建、API 调用、重试逻辑、Redis 缓存、Pydantic 校验。
"""

import hashlib
import json

from app.agent.base import BaseTool, ToolResult
from app.data.llm_prompts import SYSTEM_PROMPT, EXTRACTION_PROMPT


class LLMExtractorTool(BaseTool):
    name = "llm_extractor"
    description = "使用 LLM (DashScope/Qwen) 从原始文本提取结构化行程数据"
    input_schema = {
        "type": "object",
        "properties": {
            "raw_text": {"type": "string"},
            "health_tags": {"type": "array", "items": {"type": "string"}},
        },
        "required": ["raw_text"],
    }

    def __init__(self, api_key: str = "", model: str = "qwen-plus",
                 max_tokens: int = 4000, max_retries: int = 2,
                 redis_client=None, cache_ttl: int = 3600):
        self.api_key = api_key
        self.model = model
        self.max_tokens = max_tokens
        self.max_retries = max_retries
        self.redis_client = redis_client
        self.cache_ttl = cache_ttl

    async def execute(self, raw_text: str = "", health_tags: list[str] = None,
                      **kwargs) -> ToolResult:
        """调用 LLM 提取结构化行程数据。

        Args:
            raw_text: 经 PII 剥离后的行程纯文本
            health_tags: 客群慢病标签列表

        Returns:
            ToolResult with structured_data dict on success
        """
        raise NotImplementedError

    def _compute_hash(self, raw_text: str) -> str:
        """计算文本 SHA256 哈希，用于缓存键."""
        return hashlib.sha256(raw_text.encode("utf-8")).hexdigest()

    def _build_messages(self, raw_text: str) -> list[dict]:
        """构建 OpenAI 兼容的 messages 列表."""
        return [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": EXTRACTION_PROMPT.format(
                raw_text=raw_text, json_schema="{}")},
        ]

    async def _call_llm(self, messages: list[dict]) -> dict:
        """调用 DashScope API，返回解析后的 JSON dict."""
        raise NotImplementedError

    async def _validate_output(self, raw_output: dict) -> dict:
        """Pydantic 校验 LLM 输出，补全缺失字段."""
        raise NotImplementedError
