"""AES-256-GCM 加密层 — 健康数据保护 (PIPL 第 28 条合规).

存储格式: Base64(Nonce(12B) || Ciphertext || Tag(16B))
"""

import base64
import os

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.core.logging import get_logger

logger = get_logger(__name__)

_ENCRYPTION_KEY_BYTES: bytes | None = None
_ENCRYPTION_KEY_CHECKSUM: str | None = None


def init_encryption(key: str) -> None:
    """初始化加密密钥 (启动时调用)。

    Args:
        key: Base64 编码的 32 字节密钥 (设置 ENCRYPTION_KEY)

    Raises:
        ValueError: 密钥格式无效
    """
    global _ENCRYPTION_KEY_BYTES, _ENCRYPTION_KEY_CHECKSUM
    if not key:
        logger.warning("encryption_key_empty — 健康数据将明文存储")
        _ENCRYPTION_KEY_BYTES = None
        return
    try:
        key_bytes = base64.b64decode(key)
    except Exception as e:
        raise ValueError("ENCRYPTION_KEY 必须是 Base64 编码的 32 字节密钥") from e
    if len(key_bytes) != 32:
        raise ValueError(
            f"ENCRYPTION_KEY 解码后长度必须为 32 字节 (实际 {len(key_bytes)})"
        )
    _ENCRYPTION_KEY_BYTES = key_bytes
    _ENCRYPTION_KEY_CHECKSUM = base64.b64encode(
        AESGCM(key_bytes).encrypt(b"\x00" * 12, b"checksum", None)[-16:]
    ).decode()[:8]
    logger.info("encryption_initialized", checksum=_ENCRYPTION_KEY_CHECKSUM)


def is_encryption_available() -> bool:
    return _ENCRYPTION_KEY_BYTES is not None


def encrypt(plaintext: str) -> str:
    """AES-256-GCM 加密字符串。

    Returns:
        Base64(Nonce(12B) || Ciphertext || Tag(16B))
    """
    if _ENCRYPTION_KEY_BYTES is None:
        return plaintext  # 无密钥时回退为明文
    nonce = os.urandom(12)
    aesgcm = AESGCM(_ENCRYPTION_KEY_BYTES)
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode("utf-8"), None)
    # nonce(12) + ciphertext(可变) + tag(16, 内置在 ciphertext 中)
    return base64.b64encode(nonce + ciphertext).decode("ascii")


def decrypt(encoded: str) -> str:
    """AES-256-GCM 解密字符串。

    自动检测明文回退: 如果输入不是合法的 Base64 加密格式, 视为明文直接返回。
    """
    if _ENCRYPTION_KEY_BYTES is None:
        return encoded
    try:
        raw = base64.b64decode(encoded)
    except Exception:
        return encoded  # 明文回退 (历史数据或密钥未配置)
    if len(raw) < 28:  # nonce(12) + tag(16) 最小值
        return encoded
    nonce = raw[:12]
    ciphertext = raw[12:]
    aesgcm = AESGCM(_ENCRYPTION_KEY_BYTES)
    try:
        return aesgcm.decrypt(nonce, ciphertext, None).decode("utf-8")
    except Exception:
        logger.warning("decrypt_failed — 可能为明文数据或密钥轮换")
        return encoded  # 返回原始值，由上层兜底
