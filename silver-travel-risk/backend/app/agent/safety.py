"""Agent 安全控制层 — 文件验证、PII 剥离（含审计日志）、速率限制."""

import re
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from app.config import settings

PII_PATTERNS: dict[str, re.Pattern] = {
    "phone": re.compile(r"1[3-9]\d{9}"),
    "id_card": re.compile(r"\d{17}[\dXx]"),
    "name": re.compile(r"(姓名|联系人|游客)[：:]\s*[一-龥]{2,4}"),
}

REPLACEMENT = "[已脱敏]"


@dataclass
class PIIAuditResult:
    """PII 剥离结构化审计结果 — 包含完整的操作追踪信息."""

    timestamp: str = field(default_factory=lambda: datetime.now(UTC).isoformat())
    source_text_length: int = 0
    cleaned_text_length: int = 0
    total_replacements: int = 0
    patterns_triggered: dict[str, int] = field(default_factory=dict)
    details: list[dict[str, Any]] = field(default_factory=list)
    itinerary_id: str | None = None
    user_id: str | None = None
    user_email: str | None = None
    client_ip: str | None = None

    def to_log_entry(self) -> dict[str, Any]:
        return {
            "timestamp": self.timestamp,
            "source_length": self.source_text_length,
            "cleaned_length": self.cleaned_text_length,
            "total_replacements": self.total_replacements,
            "patterns_triggered": self.patterns_triggered,
            "itinerary_id": self.itinerary_id,
            "user_id": self.user_id,
        }

    def to_db_dict(self) -> dict[str, Any]:
        return {
            "source_text_length": self.source_text_length,
            "cleaned_text_length": self.cleaned_text_length,
            "total_replacements": self.total_replacements,
            "patterns_triggered": self.patterns_triggered,
            "replacement_detail": {
                "details": self.details,
                "replacement_marker": REPLACEMENT,
            },
            "itinerary_id": self.itinerary_id,
            "user_id": self.user_id,
            "user_email": self.user_email,
            "client_ip": self.client_ip,
        }


def validate_file(file_path: str | Path) -> bool:
    path = Path(file_path)
    ext = path.suffix.lower()
    if ext not in (".docx", ".pdf"):
        return False
    if path.stat().st_size > settings.MAX_FILE_SIZE_MB * 1024 * 1024:
        return False
    return True


def strip_pii(text: str) -> str:
    """PII 剥离 — 向后兼容的简单调用 (不记录审计日志)."""
    for pattern in PII_PATTERNS.values():
        text = pattern.sub(REPLACEMENT, text)
    return text


def strip_pii_with_audit(
    text: str,
    itinerary_id: str | None = None,
    user_id: str | None = None,
    user_email: str | None = None,
    client_ip: str | None = None,
) -> tuple[str, PIIAuditResult]:
    """PII 剥离 + 结构化审计 — 返回 (脱敏后文本, 审计结果).

    审计结果包含:
      - 每种模式匹配次数 (patterns_triggered)
      - 每次替换的位置和类型 (details)
      - 调用者上下文 (itinerary_id, user_id, client_ip)
    """
    result = PIIAuditResult(
        source_text_length=len(text),
        itinerary_id=itinerary_id,
        user_id=user_id,
        user_email=user_email,
        client_ip=client_ip,
    )

    cleaned = text
    for name, pattern in PII_PATTERNS.items():
        matches = list(pattern.finditer(cleaned))
        if matches:
            result.patterns_triggered[name] = len(matches)
            result.total_replacements += len(matches)
            for m in matches:
                result.details.append({
                    "pattern": name,
                    "match_length": len(m.group()),
                    "position": m.start(),
                })
            cleaned = pattern.sub(REPLACEMENT, cleaned)

    result.cleaned_text_length = len(cleaned)
    return cleaned, result


async def check_rate_limit(client_ip: str, redis_client) -> bool:
    limit = settings.RATE_LIMIT_PER_MINUTE
    key = f"rate_limit:{client_ip}"
    try:
        current = await redis_client.get(key)
        if current and int(current) >= limit:
            return False
        pipe = redis_client.pipeline()
        pipe.incr(key)
        pipe.expire(key, 60)
        await pipe.execute()
        return True
    except Exception:
        # Redis 不可用时放行，避免限流器成为单点故障
        return True
