"""统一错误响应 Schema v2 — 基于 ErrorCode 构建。

所有 API 错误通过 AppError → exception_handler 自动转换为 ErrorResponse。
"""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ErrorResponse(BaseModel):
    """API 错误统一格式。

    示例:
      {
        "success": false,
        "code": "LLM_TIMEOUT",
        "message": "AI 服务调用超时",
        "data": null,
        "meta": {"detail": "DashScope 30s 超时", "trace_id": "a1b2c3d4e5f6"}
      }
    """

    success: bool = False
    code: str = Field(..., description="ErrorCode 枚举值 e.g. LLM_TIMEOUT")
    message: str = Field(..., description="面向用户的消息")
    data: None = None
    meta: dict[str, Any] | None = Field(
        default=None, description="detail / trace_id / node / 调试上下文"
    )

    model_config = {"json_schema_extra": {
        "examples": [{
            "success": False,
            "code": "LLM_TIMEOUT",
            "message": "AI 服务调用超时",
            "data": None,
            "meta": {"detail": "DashScope 30s 超时", "trace_id": "a1b2c3d4e5f6"},
        }]
    }}
