"""速率限制 — 全局 Limiter 实例, 供路由级装饰器使用."""

from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address, default_limits=["100/minute"])
