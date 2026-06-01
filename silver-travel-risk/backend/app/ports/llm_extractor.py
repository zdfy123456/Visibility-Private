"""LLM extraction port."""

from typing import Any, Protocol


class LLMExtractorPort(Protocol):
    name: str

    async def execute(
        self,
        *,
        raw_text: str,
        health_tags: list[str] | None = None,
        **kwargs: Any,
    ):
        ...

