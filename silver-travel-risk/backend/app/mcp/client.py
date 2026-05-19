"""MCP Client — JSON-RPC 2.0 通信层.

管理 MCP server 子进程生命周期, 通过 stdio 发送 JSON-RPC 请求.
支持: initialize, tools/list, tools/call 三个核心方法.
"""

from __future__ import annotations

import asyncio
import json
import uuid
from dataclasses import dataclass, field
from typing import Any

from app.mcp.config import MCPServerConfig
from app.core.logging import get_logger

logger = get_logger(__name__)

# 所有 MCP server 共有请求 ID 计数器, 限 32-bit 有符号整数范围
_REQUEST_ID_COUNTER = 0
_REQUEST_ID_LOCK = asyncio.Lock()


async def _next_id() -> int:
    global _REQUEST_ID_COUNTER
    async with _REQUEST_ID_LOCK:
        _REQUEST_ID_COUNTER = (_REQUEST_ID_COUNTER + 1) % (2_147_483_647)
        return _REQUEST_ID_COUNTER


@dataclass
class MCPTool:
    """MCP tool 描述 (对应 tools/list 返回值)."""

    name: str
    description: str = ""
    input_schema: dict[str, Any] = field(default_factory=dict)


@dataclass
class MCPCallResult:
    """MCP 工具调用结果."""

    success: bool
    data: Any = None
    error: str | None = None
    server_name: str = ""
    tool_name: str = ""
    duration_ms: float = 0.0


class MCPClient:
    """单个 MCP Server 的 JSON-RPC 客户端.

    启动子进程, 通过 stdio 发送 JSON-RPC 请求, 解析响应.
    """

    def __init__(self, config: MCPServerConfig) -> None:
        self.config = config
        self._process: asyncio.subprocess.Process | None = None
        self._reader: asyncio.StreamReader | None = None
        self._writer: asyncio.StreamWriter | None = None
        self._tools: dict[str, MCPTool] = {}
        self._server_info: dict[str, Any] = {}
        self._started = False

    # ── lifecycle ─────────────────────────────────────────────

    @property
    def is_started(self) -> bool:
        return self._started and self._process is not None and self._process.returncode is None

    async def start(self) -> None:
        """启动 MCP server 子进程并完成初始化握手."""
        if self._started:
            return

        if not self.config.enabled:
            logger.info("mcp_server_disabled", name=self.config.name)
            return

        cmd = self.config.full_command
        logger.info("mcp_starting", name=self.config.name, command=cmd)

        try:
            self._process = await asyncio.create_subprocess_exec(
                *cmd,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=self.config.env or None,
            )
        except FileNotFoundError:
            logger.error("mcp_start_failed",
                         name=self.config.name,
                         reason=f"命令未找到: {cmd[0]}")
            return
        except Exception as exc:
            logger.error("mcp_start_failed",
                         name=self.config.name,
                         reason=str(exc))
            return

        self._reader = self._process.stdout
        self._writer = self._process.stdin

        # 初始化握手
        init_result = await self._request("initialize", {
            "protocolVersion": "2024-11-05",
            "capabilities": {},
            "clientInfo": {"name": "silver-risk-mcp", "version": "1.0.0"},
        }, timeout=self.config.startup_timeout)

        if init_result is not None:
            self._server_info = init_result
            # 获取工具列表
            tools_result = await self._request("tools/list", {}, timeout=10.0)
            if isinstance(tools_result, dict) and "tools" in tools_result:
                for t in tools_result["tools"]:
                    self._tools[t["name"]] = MCPTool(
                        name=t["name"],
                        description=t.get("description", ""),
                        input_schema=t.get("inputSchema", {}),
                    )
            self._started = True
            logger.info("mcp_started",
                        name=self.config.name,
                        tools=len(self._tools))
        else:
            logger.error("mcp_init_failed", name=self.config.name)
            await self.stop()

    async def stop(self) -> None:
        """关闭 MCP server 子进程."""
        if self._process and self._process.returncode is None:
            try:
                self._process.terminate()
                await asyncio.wait_for(self._process.wait(), timeout=5.0)
            except asyncio.TimeoutError:
                self._process.kill()
                await self._process.wait()
            except Exception:
                pass

        self._started = False
        self._process = None
        self._reader = None
        self._writer = None

    # ── public API ────────────────────────────────────────────

    async def call_tool(
        self,
        tool_name: str,
        arguments: dict[str, Any],
        timeout: float | None = None,
    ) -> MCPCallResult:
        """调用 MCP server 上的指定工具."""
        t0 = asyncio.get_event_loop().time()

        if tool_name not in self._tools:
            return MCPCallResult(
                success=False,
                error=f"Tool '{tool_name}' not available on server '{self.config.name}'",
                server_name=self.config.name,
                tool_name=tool_name,
            )

        raw = await self._request(
            "tools/call",
            {"name": tool_name, "arguments": arguments},
            timeout=timeout or self.config.timeout,
        )

        dt = (asyncio.get_event_loop().time() - t0) * 1000

        if raw is None:
            return MCPCallResult(
                success=False,
                error="MCP server unreachable",
                server_name=self.config.name,
                tool_name=tool_name,
                duration_ms=dt,
            )

        if isinstance(raw, dict) and raw.get("isError"):
            return MCPCallResult(
                success=False,
                error=str(raw.get("content", "Unknown error")),
                server_name=self.config.name,
                tool_name=tool_name,
                duration_ms=dt,
            )

        content = raw.get("content", raw) if isinstance(raw, dict) else raw
        return MCPCallResult(
            success=True,
            data=content,
            server_name=self.config.name,
            tool_name=tool_name,
            duration_ms=dt,
        )

    async def list_tools(self) -> list[MCPTool]:
        return list(self._tools.values())

    # ── JSON-RPC ──────────────────────────────────────────────

    async def _request(
        self,
        method: str,
        params: dict[str, Any],
        timeout: float = 30.0,
    ) -> Any | None:
        if not self._writer or not self._reader:
            return None

        req_id = await _next_id()
        request = {
            "jsonrpc": "2.0",
            "id": req_id,
            "method": method,
            "params": params,
        }
        payload = json.dumps(request, ensure_ascii=False) + "\n"

        try:
            self._writer.write(payload.encode("utf-8"))
            await asyncio.wait_for(self._writer.drain(), timeout=5.0)
        except (BrokenPipeError, ConnectionResetError, asyncio.TimeoutError) as exc:
            logger.error("mcp_write_failed",
                         name=self.config.name,
                         method=method,
                         error=str(exc))
            await self.stop()
            return None

        try:
            line = await asyncio.wait_for(self._reader.readline(), timeout=timeout)
        except asyncio.TimeoutError:
            logger.warning("mcp_read_timeout",
                          name=self.config.name,
                          method=method,
                          timeout=timeout)
            return None

        if not line:
            return None

        try:
            response = json.loads(line.decode("utf-8"))
        except json.JSONDecodeError as exc:
            logger.warning("mcp_parse_error",
                          name=self.config.name,
                          error=str(exc))
            return None

        if response.get("error"):
            err = response["error"]
            logger.warning("mcp_rpc_error",
                          name=self.config.name,
                          method=method,
                          code=err.get("code"),
                          message=err.get("message"))
            return None

        return response.get("result")
