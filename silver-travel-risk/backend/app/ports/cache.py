"""Cache port."""

from typing import Any, Protocol


class CachePort(Protocol):
    async def get(self, key: str, namespace: str) -> Any:
        ...

    async def set(self, key: str, value: Any, namespace: str, ttl_seconds: int | None = None) -> None:
        ...

    async def invalidate(self, key: str, namespace: str) -> None:
        ...

