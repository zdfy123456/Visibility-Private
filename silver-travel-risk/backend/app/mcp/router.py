"""MCP Router — 路由层.

在 MCPClient 之上叠加:
  - timeout   (asyncio.wait_for)
  - retry     (tenacity — 指数退避)
  - fallback  (降级到本地数据)
  - cache     (L1/L2/L3 多层缓存)
"""

from __future__ import annotations

import asyncio
import json
from pathlib import Path
from typing import Any

from pydantic import BaseModel

from app.cache.config import CACHE_POLICIES, MCP_TOOL_TTL
from app.cache.policy import CacheNamespace, CachePolicy
from app.mcp.client import MCPCallResult, MCPClient
from app.core.logging import get_logger

logger = get_logger(__name__)

# 降级数据目录 (fallback 时加载本地 JSON)
_FALLBACK_DIR = Path(__file__).parent.parent.parent / "data" / "fallback"


class _RetryableError(Exception):
    """包装可重试的 MCP 错误."""


class MCPRouter:
    """MCP 调用路由器 — timeout / retry / fallback / L1-L2-L3 cache."""

    def __init__(
        self,
        clients: dict[str, MCPClient],
        cache=None,         # MCPCache (向后兼容)
        cache_manager=None,  # CacheManager (L1+L2+L3, 推荐)
        max_retries: int = 3,
        retry_backoff_base: float = 1.0,
        retry_backoff_max: float = 10.0,
        fallback_enabled: bool = True,
    ) -> None:
        self._clients = clients
        self._cache = cache
        self._cache_manager = cache_manager
        self.max_retries = max_retries
        self.retry_backoff_base = retry_backoff_base
        self.retry_backoff_max = retry_backoff_max
        self.fallback_enabled = fallback_enabled

    # ── public API ────────────────────────────────────────────

    async def call(
        self,
        server_name: str,
        tool_name: str,
        arguments: dict[str, Any],
        *,
        model: type[BaseModel] | None = None,
        cache_ttl: int | None = None,
        timeout: float | None = None,
    ) -> MCPCallResult:
        """调用 MCP 工具 — 完整 QoS 栈."""
        client = self._clients.get(server_name)
        if client is None:
            return MCPCallResult(
                success=False,
                error=f"MCP server '{server_name}' not found",
                server_name=server_name,
                tool_name=tool_name,
            )

        # 1. 检查 L1/L2/L3 多层缓存
        if self._cache_manager is not None:
            cache_key = f"{server_name}:{tool_name}:{json.dumps(arguments, sort_keys=True, ensure_ascii=False)}"
            policy = self._make_mcp_policy(tool_name)
            cached, is_stale = await self._cache_manager.get(cache_key, policy)
            if cached is not None:
                logger.debug("mcp_cache_hit",
                            server=server_name,
                            tool=tool_name,
                            stale=is_stale)
                parsed = self._parse_output(cached, model)
                return MCPCallResult(
                    success=True,
                    data=parsed or cached,
                    server_name=server_name,
                    tool_name=tool_name,
                )
        elif self._cache:
            cached = await self._cache.get(server_name, tool_name, arguments)
            if cached is not None:
                logger.debug("mcp_cache_hit",
                            server=server_name,
                            tool=tool_name)
                parsed = self._parse_output(cached, model)
                return MCPCallResult(
                    success=True,
                    data=parsed or cached,
                    server_name=server_name,
                    tool_name=tool_name,
                )

        # 2. 调用 (带重试)
        try:
            result = await self._call_with_retry(client, tool_name, arguments, timeout)
        except Exception as exc:
            logger.error("mcp_call_failed",
                        server=server_name,
                        tool=tool_name,
                        error=str(exc))
            result = MCPCallResult(
                success=False,
                error=str(exc),
                server_name=server_name,
                tool_name=tool_name,
            )

        # 3. 成功 → 写入多层缓存 + 结构化输出
        if result.success:
            cache_key = f"{server_name}:{tool_name}:{json.dumps(arguments, sort_keys=True, ensure_ascii=False)}"
            if self._cache_manager is not None:
                policy = self._make_mcp_policy(tool_name)
                await self._cache_manager.set(cache_key, result.data, policy)
            elif self._cache:
                ttl = cache_ttl or (self._cache.default_ttl if self._cache else 3600)
                await self._cache.set(server_name, tool_name, arguments, result.data, ttl=ttl)

            parsed = self._parse_output(result.data, model)
            if parsed is not None:
                result.data = parsed
            return result

        # 4. 失败 → 降级
        if self.fallback_enabled:
            fallback_data = self._load_fallback(tool_name, arguments)
            if fallback_data is not None:
                logger.warning("mcp_fallback_used",
                              server=server_name,
                              tool=tool_name)
                parsed = self._parse_output(fallback_data, model)
                return MCPCallResult(
                    success=True,
                    data=parsed or fallback_data,
                    server_name=server_name,
                    tool_name=tool_name,
                )

        return result

    # ── retry ─────────────────────────────────────────────────

    async def _call_with_retry(
        self,
        client: MCPClient,
        tool_name: str,
        arguments: dict[str, Any],
        timeout: float | None,
    ) -> MCPCallResult:
        last_error: MCPCallResult | None = None

        for attempt in range(1, self.max_retries + 1):
            try:
                result = await client.call_tool(tool_name, arguments, timeout=timeout)
            except Exception as exc:
                last_error = MCPCallResult(
                    success=False,
                    error=str(exc),
                    server_name=client.config.name,
                    tool_name=tool_name,
                )
            else:
                if result.success:
                    return result
                last_error = result

            if attempt < self.max_retries:
                wait = min(
                    self.retry_backoff_base * (2 ** (attempt - 1)),
                    self.retry_backoff_max,
                )
                logger.warning("mcp_retry",
                              server=client.config.name,
                              tool=tool_name,
                              attempt=attempt,
                              wait=wait)
                await asyncio.sleep(wait)

        return last_error or MCPCallResult(
            success=False,
            error="max retries exhausted",
            server_name=client.config.name,
            tool_name=tool_name,
        )

    # ── structured output ─────────────────────────────────────

    @staticmethod
    def _parse_output(data: Any, model: type[BaseModel] | None) -> Any | None:
        """尝试将 MCP 原始输出解析为 Pydantic 模型."""
        if model is None or data is None:
            return None
        if isinstance(data, model):
            return data
        if isinstance(data, dict):
            try:
                return model(**data)
            except Exception:
                pass
        return None

    # ── fallback ──────────────────────────────────────────────

    @staticmethod
    def _make_mcp_policy(tool_name: str) -> CachePolicy:
        """为 MCP 工具生成缓存策略, 支持工具级 TTL 覆盖."""
        base = CACHE_POLICIES[CacheNamespace.MCP_RESPONSE]
        tool_ttl = MCP_TOOL_TTL.get(tool_name, base.ttl_seconds)
        return CachePolicy(
            namespace=base.namespace,
            tier=base.tier,
            ttl_seconds=tool_ttl,
            stale_seconds=base.stale_seconds,
            l1_max_entries=base.l1_max_entries,
        )

    @staticmethod
    def _load_fallback(tool_name: str, arguments: dict[str, Any]) -> dict | None:
        """加载本地降级数据."""
        fallback_file = _FALLBACK_DIR / f"{tool_name}.json"
        if not fallback_file.exists():
            return None
        try:
            with open(fallback_file, encoding="utf-8") as f:
                data = json.load(f)

            # fallback 文件可能是 { "default": {...} } 或直接数据
            if isinstance(data, dict) and "default" in data and len(data) == 1:
                return data["default"]
            return data
        except Exception as exc:
            logger.warning("mcp_fallback_load_error",
                          tool=tool_name,
                          error=str(exc))
            return None
