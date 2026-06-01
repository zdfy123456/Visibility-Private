"""IP 白名单中间件 — Phase C 灰度上线 内部 IP 限制.

读取 Nginx 转发的 X-Real-IP / X-Forwarded-For 头部,
按 CIDR 白名单过滤请求。

配置:
  IP_WHITELIST_ENABLED=true   → 启用白名单
  IP_WHITELIST_ALLOWED=...    → 逗号分隔 CIDR 列表
  IP_WHITELIST_BYPASS_DOCS=true → /docs /health 免检
"""

import ipaddress

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

BYPPASS_PATHS = {"/health", "/ready", "/metrics", "/docs", "/openapi.json", "/redoc"}


def _parse_allowed_networks(raw: str) -> list[ipaddress.IPv4Network | ipaddress.IPv6Network]:
    """解析逗号分隔的 CIDR 列表."""
    networks: list[ipaddress.IPv4Network | ipaddress.IPv6Network] = []
    if not raw.strip():
        return networks
    for item in raw.split(","):
        item = item.strip()
        if not item:
            continue
        try:
            networks.append(ipaddress.ip_network(item, strict=False))
        except ValueError:
            logger.warning("ip_whitelist_bad_cidr", cidr=item)
    return networks


def _client_ip(request: Request) -> str:
    """从 Nginx 代理头中提取客户端真实 IP."""
    # X-Forwarded-For 的最左端是原始客户端
    forwarded = request.headers.get("X-Forwarded-For", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("X-Real-IP", "")
    if real_ip:
        return real_ip.strip()
    # fallback: 直连 IP
    if request.client:
        return request.client.host
    return "127.0.0.1"


def _ip_matches(ip_str: str, networks: list) -> bool:
    """检查 IP 是否匹配任一 CIDR."""
    try:
        addr = ipaddress.ip_address(ip_str)
    except ValueError:
        return False
    return any(addr in net for net in networks)


class IPWhitelistMiddleware(BaseHTTPMiddleware):
    """IP 白名单中间件 — 不在白名单的请求返回 403."""

    def __init__(self, app, networks: list, bypass_docs: bool = True):
        super().__init__(app)
        self.networks = networks
        self.bypass_docs = bypass_docs

    async def dispatch(self, request: Request, call_next):
        if self.bypass_docs and request.url.path in BYPPASS_PATHS:
            return await call_next(request)

        client = _client_ip(request)
        if not _ip_matches(client, self.networks):
            logger.warning("ip_whitelist_blocked", client_ip=client, path=str(request.url))
            return JSONResponse(
                status_code=403,
                content={
                    "success": False,
                    "code": "IP_NOT_WHITELISTED",
                    "message": "灰度阶段仅限内部 IP 访问",
                    "data": None,
                },
            )
        return await call_next(request)


def setup_ip_whitelist(app: FastAPI) -> None:
    """根据配置注册 IP 白名单中间件."""
    if not settings.IP_WHITELIST_ENABLED:
        logger.info("ip_whitelist_disabled")
        return

    networks = _parse_allowed_networks(settings.IP_WHITELIST_ALLOWED)
    if not networks:
        logger.warning("ip_whitelist_enabled_but_empty", allowed=settings.IP_WHITELIST_ALLOWED)
        return

    app.add_middleware(
        IPWhitelistMiddleware,
        networks=networks,
        bypass_docs=settings.IP_WHITELIST_BYPASS_DOCS,
    )
    logger.info(
        "ip_whitelist_enabled",
        cidr_count=len(networks),
        bypass_docs=settings.IP_WHITELIST_BYPASS_DOCS,
    )
