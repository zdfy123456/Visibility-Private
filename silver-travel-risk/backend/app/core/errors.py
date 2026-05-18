"""AppError 异常类 — 全项目统一异常。

用法:
  raise AppError(ErrorCode.NOT_FOUND, detail=f"Itinerary {id} not found")
  raise AppError(ErrorCode.LLM_TIMEOUT, detail="DashScope 30s 超时", cause=e)

在 main.py 的 exception_handler 中自动转换为 JSON 响应。
"""

from __future__ import annotations

import time
import traceback
import uuid
from typing import Any

from app.core.error_codes import ErrorCode


class AppError(Exception):
    """统一应用异常 — 携带错误码、结构化详情、trace 信息。

    属性:
      code:     ErrorCode 枚举值
      message:  面向用户的消息 (默认使用 ErrorCode.default_message)
      detail:   面向开发者的详细信息 / 调试上下文
      cause:    原始异常 (链式异常保留)
      trace_id: 请求追踪 ID (链路追踪 / OpenTelemetry)
      timestamp: 错误发生时间戳
      traceback: 错误回溯 (仅在 debug 模式下填充)
      meta:     附加元数据 (LangGraph node / MCP tool / etc.)
    """

    def __init__(
        self,
        code: ErrorCode,
        detail: str = "",
        cause: Exception | None = None,
        trace_id: str | None = None,
        meta: dict[str, Any] | None = None,
    ):
        self.code = code
        self.detail = detail
        self.cause = cause
        self.trace_id = trace_id or str(uuid.uuid4())[:12]
        self.timestamp = time.time()
        self.traceback_str: str | None = None
        self.meta = meta or {}

        # 链式异常
        super().__init__(self._fmt())

    def _fmt(self) -> str:
        parts = [f"[{self.code.value}] {self.code.default_message}"]
        if self.detail:
            parts.append(f"detail={self.detail}")
        if self.cause:
            parts.append(f"cause={self.cause!r}")
        return " | ".join(parts)

    def capture_traceback(self) -> AppError:
        """捕获当前 traceback (仅在 debug 模式下调用)。"""
        self.traceback_str = "".join(
            traceback.format_exception(None, self, self.__traceback__)
        )
        return self

    def to_dict(self) -> dict:
        """序列化为 API 响应 error 字段。"""
        d: dict = {
            "code": self.code.value,
            "category": self.code.category,
            "message": self.code.default_message,
            "trace_id": self.trace_id,
        }
        if self.detail:
            d["detail"] = self.detail
        if self.traceback_str:
            d["traceback"] = self.traceback_str
        if self.meta:
            d["meta"] = self.meta
        return d
