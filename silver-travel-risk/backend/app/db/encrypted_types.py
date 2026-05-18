"""SQLAlchemy 加密类型装饰器 — 自动在读写时加解密。

使用方法:
    from app.db.encrypted_types import EncryptedText, EncryptedJSON

    class Itinerary(Base):
        raw_text: Mapped[str | None] = mapped_column(EncryptedText)
        health_tags: Mapped[list | None] = mapped_column(EncryptedJSON)
"""

import json

from sqlalchemy import String, Text
from sqlalchemy.types import TypeDecorator

from app.core.encryption import encrypt, decrypt


class EncryptedText(TypeDecorator):
    """AES-256-GCM 加密的 Text 列。

    存储格式: SQLAlchemy Text → Base64 加密字符串
    """

    impl = Text
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        return encrypt(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        return decrypt(value)


class EncryptedJSON(TypeDecorator):
    """AES-256-GCM 加密的 JSONB 列。

    存储格式: JSON → 字符串 → Base64 加密字符串
    """

    impl = Text
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        return encrypt(json.dumps(value, ensure_ascii=False))

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        plain = decrypt(value)
        return json.loads(plain)
