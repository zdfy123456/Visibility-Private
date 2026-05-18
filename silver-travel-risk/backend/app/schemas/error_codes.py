"""向后兼容 shim — 重新导出 v2 ErrorCode + 构造 ERROR_CODE_STATUS 映射。"""

from app.core.error_codes import ErrorCode

# 向后兼容: 错误码 → HTTP 状态码映射 (供可能存在的旧代码使用)
ERROR_CODE_STATUS: dict[ErrorCode, int] = {e: e.http_status for e in ErrorCode}
