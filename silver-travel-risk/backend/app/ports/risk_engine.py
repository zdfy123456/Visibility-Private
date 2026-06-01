"""Risk engine port."""

from typing import Any, Protocol


class RiskEnginePort(Protocol):
    name: str

    async def execute(
        self,
        *,
        structured_data: dict,
        health_tags: list[str] | None = None,
        **kwargs: Any,
    ):
        ...
