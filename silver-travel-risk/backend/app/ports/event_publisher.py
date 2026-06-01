"""Event publishing port."""

from typing import Any, Protocol


class EventPublisherPort(Protocol):
    async def publish(
        self,
        *,
        event_type: Any,
        payload: dict,
        trace_id: str,
        itinerary_id: str,
    ) -> None:
        ...

