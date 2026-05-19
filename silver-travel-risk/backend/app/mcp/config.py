"""MCP Server 配置 — 三个 MCP server 的连接参数和启动命令."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field, fields
from pathlib import Path
from typing import Any

import yaml

CONFIG_YAML_PATH = Path(__file__).parent.parent.parent / "data" / "mcp_config.yaml"


@dataclass
class MCPServerConfig:
    """单个 MCP Server 的连接配置."""

    name: str
    command: str                     # 可执行文件路径 (npx, python, etc.)
    args: list[str] = field(default_factory=list)
    env: dict[str, str] = field(default_factory=dict)
    timeout: float = 30.0            # 单次调用超时(秒)
    startup_timeout: float = 10.0    # 子进程启动超时(秒)
    enabled: bool = True
    description: str = ""

    @property
    def full_command(self) -> list[str]:
        return [self.command] + self.args


@dataclass
class MCPConfig:
    """全部 MCP Server 配置 + 重试/缓存策略."""

    servers: list[MCPServerConfig] = field(default_factory=list)

    # 重试策略
    max_retries: int = 3
    retry_backoff_base: float = 1.0   # 指数退避基数(秒)
    retry_backoff_max: float = 10.0   # 最大退避时间(秒)

    # 缓存策略
    cache_ttl_seconds: int = 3600     # 默认 TTL
    cache_enabled: bool = True

    # 降级
    fallback_enabled: bool = True

    @classmethod
    def from_dict(cls, data: dict) -> MCPConfig:
        servers = [MCPServerConfig(**s) for s in data.get("servers", [])]
        return cls(
            servers=servers,
            max_retries=data.get("max_retries", 3),
            retry_backoff_base=data.get("retry_backoff_base", 1.0),
            retry_backoff_max=data.get("retry_backoff_max", 10.0),
            cache_ttl_seconds=data.get("cache_ttl_seconds", 3600),
            cache_enabled=data.get("cache_enabled", True),
            fallback_enabled=data.get("fallback_enabled", True),
        )


def load_config(path: Path | None = None) -> MCPConfig:
    """从 YAML 加载 MCP 配置, 若文件不存在则返回默认配置."""
    target = path or CONFIG_YAML_PATH
    if target.exists():
        data = yaml.safe_load(target.read_text(encoding="utf-8")) or {}
        return MCPConfig.from_dict(data)

    # 默认配置 — npx 调用的 MCP server (开发环境)
    default_env = {**os.environ}
    return MCPConfig(
        servers=[
            MCPServerConfig(
                name="filesystem",
                command="npx",
                args=["-y", "@modelcontextprotocol/server-filesystem", "/"],
                env=default_env,
                timeout=15.0,
                description="本地文件系统访问",
            ),
            MCPServerConfig(
                name="fetch",
                command="npx",
                args=["-y", "@modelcontextprotocol/server-fetch"],
                env=default_env,
                timeout=30.0,
                description="HTTP API 调用 (天气/地图/海拔)",
            ),
            MCPServerConfig(
                name="postgres",
                command="npx",
                args=["-y", "@anthropic/mcp-server-postgres"],
                env={
                    **default_env,
                    "DATABASE_URL": os.getenv("DATABASE_URL", ""),
                },
                timeout=30.0,
                description="PostgreSQL 数据库查询",
            ),
        ],
    )
