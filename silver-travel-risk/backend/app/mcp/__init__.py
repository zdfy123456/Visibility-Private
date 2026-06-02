"""MCP (Model Context Protocol) 工具系统.

三层架构:
  - MCPClient    — JSON-RPC 通信层, 管理 MCP server 子进程
  - MCPRouter    — 路由层, 集成 timeout / retry / fallback / cache
  - MCPToolRegistry — 注册层, 桥接 MCP tools → BaseTool 接口

MCP Servers:
  - filesystem  — 本地文件读取 (规则文件, 报告 PDF)
  - fetch       — HTTP API 调用 (天气 API, 地图 API, 海拔 API)
  - postgres    — 数据库查询 (RAG 检索, 向量查询, 评估日志)
"""

from app.mcp.cache import MCPCache
from app.mcp.client import MCPClient
from app.mcp.config import MCPServerConfig, load_config
from app.mcp.manager import MCPManager, get_mcp_manager
from app.mcp.registry import MCPToolRegistry
from app.mcp.router import MCPRouter

__all__ = [
    "MCPCache",
    "MCPClient",
    "MCPManager",
    "MCPRouter",
    "MCPServerConfig",
    "MCPToolRegistry",
    "get_mcp_manager",
    "load_config",
]
