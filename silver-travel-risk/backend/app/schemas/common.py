"""API 统一响应信封."""

from typing import Any

from pydantic import BaseModel


class APIResponse(BaseModel):
    success: bool
    data: Any = None
    error: str | None = None
    meta: dict[str, Any] | None = None
