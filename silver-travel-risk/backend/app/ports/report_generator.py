"""Report generation port."""

from typing import Any, Protocol


class ReportGeneratorPort(Protocol):
    name: str

    async def execute(
        self,
        *,
        risk_result: dict,
        structured_data: dict,
        itinerary_id: str = "",
        **kwargs: Any,
    ):
        ...

