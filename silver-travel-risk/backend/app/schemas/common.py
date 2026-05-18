"""API 统一响应信封 v2."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class APIResponse(BaseModel):
    """API 成功响应统一信封。

    code 字段仅在成功时默认 "OK"，失败响应通过 ErrorResponse 单独返回。
    """

    success: bool
    code: str = Field(default="OK", description="ErrorCode 枚举值; 成功时为 'OK'")
    message: str = Field(default="", description="面向用户的消息")
    data: Any = None
    meta: dict[str, Any] | None = None
