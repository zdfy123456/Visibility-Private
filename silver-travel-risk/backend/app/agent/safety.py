"""Agent 安全控制层 — 文件验证、PII 剥离调用点、速率限制."""

import re
from pathlib import Path

from app.config import settings


PII_PATTERNS = {
    "phone": re.compile(r"1[3-9]\d{9}"),
    "id_card": re.compile(r"\d{17}[\dXx]"),
    "name": re.compile(r"(姓名|联系人|游客)[：:]\s*[一-龥]{2,4}"),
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
    for pattern in PII_PATTERNS.values():
        text = pattern.sub("[已脱敏]", text)
    return text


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
