"""统一错误码枚举 v2 — 带分类、用户消息、HTTP 状态映射、trace 支持。

架构角色:
  - core/error_codes.py   → ErrorCode 枚举 (唯一错误码源)
  - core/errors.py         → AppError 异常类
  - schemas/error.py       → ErrorResponse Pydantic Schema
  - main.py                → AppError → JSON 异常处理器

使用方式:
  raise AppError(ErrorCode.LLM_TIMEOUT, detail="DashScope 30s 超时")
  raise AppError(ErrorCode.NOT_FOUND, detail=f"Itinerary {id} not found")
"""

from __future__ import annotations

import asyncio
import json
from enum import Enum
from typing import Any


class ErrorCode(str, Enum):
    """统一错误码 — 全项目唯一错误标识源。

    命名约定: CATEGORY_REASON (e.g. FILE_TYPE_UNSUPPORTED, LLM_TIMEOUT)
    """

    # ── 文件相关 (FILE) ────────────────────────────
    FILE_TYPE_UNSUPPORTED = ("FILE_TYPE_UNSUPPORTED", "FILE", "不支持的文件类型", 400)
    FILE_TOO_LARGE       = ("FILE_TOO_LARGE",       "FILE", "文件大小超出上限", 413)
    FILE_PARSE_FAILED    = ("FILE_PARSE_FAILED",    "FILE", "文件解析失败", 422)
    FILE_EMPTY           = ("FILE_EMPTY",           "FILE", "文件内容为空", 400)

    # ── LLM 相关 ─────────────────────────────────────
    LLM_EXTRACTION_FAILED = ("LLM_EXTRACTION_FAILED", "LLM", "AI 结构化提取失败", 502)
    LLM_TIMEOUT           = ("LLM_TIMEOUT",           "LLM", "AI 服务调用超时", 504)
    LLM_RATE_LIMITED      = ("LLM_RATE_LIMITED",      "LLM", "AI 服务请求过于频繁", 429)
    LLM_LOW_CONFIDENCE    = ("LLM_LOW_CONFIDENCE",    "LLM", "AI 提取置信度不足", 422)
    LLM_OUTPUT_INVALID    = ("LLM_OUTPUT_INVALID",    "LLM", "AI 输出格式校验失败", 502)

    # ── RAG 检索相关 (V2 预留) ─────────────────────
    RAG_RETRIEVAL_FAILED  = ("RAG_RETRIEVAL_FAILED",  "RAG", "知识库检索失败", 502)
    RAG_INDEX_NOT_READY   = ("RAG_INDEX_NOT_READY",   "RAG", "知识库索引未就绪", 503)

    # ── MCP 外部数据相关 (V2 预留) ─────────────────
    MCP_TIMEOUT           = ("MCP_TIMEOUT",           "MCP", "外部数据服务超时", 504)
    MCP_CONNECTION_FAILED = ("MCP_CONNECTION_FAILED", "MCP", "外部数据服务连接失败", 502)
    MCP_DATA_UNAVAILABLE  = ("MCP_DATA_UNAVAILABLE",  "MCP", "外部数据暂时不可用", 503)

    # ── 风险引擎相关 ───────────────────────────────
    RISK_ASSESSMENT_FAILED = ("RISK_ASSESSMENT_FAILED", "RISK", "风险评估失败", 500)
    KILL_RULE_TRIGGERED    = ("KILL_RULE_TRIGGERED",    "RISK", "一票否决规则已触发", 200)
    RULE_LOAD_FAILED       = ("RULE_LOAD_FAILED",       "RISK", "风险规则加载失败", 500)

    # ── 资源相关 ────────────────────────────────────
    NOT_FOUND      = ("NOT_FOUND",      "RESOURCE", "资源未找到", 404)
    ALREADY_EXISTS = ("ALREADY_EXISTS", "RESOURCE", "资源已存在", 409)

    # ── 鉴权相关 ────────────────────────────────────
    UNAUTHORIZED = ("UNAUTHORIZED", "AUTH", "未认证", 401)
    FORBIDDEN    = ("FORBIDDEN",    "AUTH", "无权限", 403)

    # ── 限流 ────────────────────────────────────────
    RATE_LIMITED = ("RATE_LIMITED", "SYSTEM", "请求过于频繁", 429)

    # ── 通用 ────────────────────────────────────────
    VALIDATION_ERROR    = ("VALIDATION_ERROR",    "SYSTEM", "请求参数校验失败", 422)
    INTERNAL_ERROR      = ("INTERNAL_ERROR",      "SYSTEM", "系统内部错误", 500)
    SERVICE_UNAVAILABLE = ("SERVICE_UNAVAILABLE", "SYSTEM", "服务暂时不可用", 503)
    PIPELINE_TIMEOUT    = ("PIPELINE_TIMEOUT",    "SYSTEM", "处理流水线超时", 504)
    CONFIG_ERROR        = ("CONFIG_ERROR",        "SYSTEM", "系统配置错误", 500)

    def __new__(cls, code: str, category: str, message: str, http_status: int) -> ErrorCode:
        obj = str.__new__(cls, code)
        obj._value_ = code
        obj.__dict__["_category"] = category
        obj.__dict__["_message"] = message
        obj.__dict__["_http_status"] = http_status
        return obj

    # ── 只读属性 ────────────────────────────────────

    @property
    def category(self) -> str:
        return str(self.__dict__["_category"])

    @property
    def default_message(self) -> str:
        return str(self.__dict__["_message"])

    @property
    def http_status(self) -> int:
        return int(self.__dict__["_http_status"])

    @property
    def code(self) -> str:
        """兼容前端 { code: "LLM_TIMEOUT" } 格式。"""
        return str(self.value)

    # ── 工具方法 ────────────────────────────────────

    @classmethod
    def from_exception(cls, exc: Exception) -> ErrorCode:
        """从异常类型自动映射到错误码 (用于异常处理器)。"""
        timeout_error: type[BaseException] | None = None
        connection_error: type[BaseException] | None = None
        status_error: type[BaseException] | None = None
        try:
            from openai import APIConnectionError, APIStatusError, APITimeoutError

            timeout_error = APITimeoutError
            connection_error = APIConnectionError
            status_error = APIStatusError
        except ImportError:
            pass

        if timeout_error is not None and isinstance(exc, timeout_error):
            return cls.LLM_TIMEOUT
        if connection_error is not None and isinstance(exc, connection_error):
            return cls.MCP_CONNECTION_FAILED
        if status_error is not None and isinstance(exc, status_error):
            status_code = int(getattr(exc, "status_code", 0) or 0)
            if status_code == 429:
                return cls.LLM_RATE_LIMITED
            if status_code >= 500:
                return cls.SERVICE_UNAVAILABLE
            return cls.LLM_EXTRACTION_FAILED
        if isinstance(exc, asyncio.TimeoutError):
            return cls.PIPELINE_TIMEOUT
        if isinstance(exc, json.JSONDecodeError):
            return cls.LLM_OUTPUT_INVALID
        if isinstance(exc, ValueError):
            return cls.VALIDATION_ERROR
        return cls.INTERNAL_ERROR

    @classmethod
    def all_codes(cls) -> list[dict[str, Any]]:
        """导出全部错误码 (供前端 / OpenAPI schema 生成)。"""
        return [
            {
                "code": e.value,
                "category": e.category,
                "message": e.default_message,
                "http_status": e.http_status,
            }
            for e in cls
        ]
