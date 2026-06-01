"""特性开关 (Feature Flag) — 灰度发布与 A/B 测试.

配置来源优先级: 环境变量 > Redis > YAML 默认值.

使用:
  from app.core.feature_flags import flags
  if flags.enabled("react_agent_v2"):
      ...

环境变量:
  FF_REACT_AGENT_V2=true     → 启用 ReAct Agent V2
  FF_ENHANCED_ANALYSIS=true  → 启用 LLM 增强分析
  FF_ALERT_AGENT=true        → 启用行中告警
  FF_RAG_RETRIEVAL=true      → 启用 RAG 检索
  FF_MCP_TOOLS=true          → 启用 MCP 外部工具
  FF_GRAYSCALE_PCT=20        → 灰度流量百分比 (0-100)
"""

import os
import random
from typing import Any

import yaml
from pydantic import BaseModel, Field


class FlagDefinition(BaseModel):
    """单个特性开关定义."""
    key: str
    default: bool = False
    description: str = ""
    grayscale_pct: int = 100
    env_var: str = ""
    category: str = "general"


class FeatureFlags:
    """特性开关管理器.

    支持三种启用条件:
    1. 全局开关 — 环境变量 FF_<NAME>=true
    2. 灰度百分比 — 随机采样 percentage < grayscale_pct
    3. 默认值 — YAML 配置文件中的默认值
    """

    def __init__(self, config_path: str | None = None):
        self._definitions: dict[str, FlagDefinition] = {}
        self._overrides: dict[str, bool] = {}
        if config_path:
            self._load_from_yaml(config_path)
        self._load_env_overrides()

    def _load_from_yaml(self, path: str) -> None:
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = yaml.safe_load(f) or {}
            for item in data.get("flags", []):
                fd = FlagDefinition(**item)
                self._definitions[fd.key] = fd
        except FileNotFoundError:
            pass

    def _load_env_overrides(self) -> None:
        for key, fd in self._definitions.items():
            env_var = fd.env_var or f"FF_{key.upper()}"
            value = os.getenv(env_var)
            if value is not None:
                self._overrides[key] = value.lower() in ("true", "1", "yes", "on")

    def register(self, key: str, default: bool = False, description: str = "",
                 grayscale_pct: int = 100, env_var: str = "",
                 category: str = "general") -> None:
        self._definitions[key] = FlagDefinition(
            key=key, default=default, description=description,
            grayscale_pct=grayscale_pct, env_var=env_var, category=category,
        )
        self._load_env_overrides()

    def enabled(self, key: str, user_id: str | None = None) -> bool:
        """检查特性是否对当前请求启用.

        Args:
            key: 特性键名
            user_id: 可选的用户标识。用于基于用户的一致性灰度分流。
                     同一 user_id 总是得到相同结果 (非 session 级别).
        """
        fd = self._definitions.get(key)
        if fd is None:
            return False

        # 优先级 1: 环境变量覆盖
        if key in self._overrides:
            return self._overrides[key]

        # 优先级 2: 灰度百分比分流
        if fd.grayscale_pct < 100:
            seed = user_id or str(random.getrandbits(32))
            bucket = hash(f"{key}:{seed}") % 100
            return bucket < fd.grayscale_pct

        # 优先级 3: YAML 默认值
        return fd.default

    def set_override(self, key: str, enabled: bool) -> None:
        """运行时覆盖 (从 Redis 加载时使用)."""
        self._overrides[key] = enabled

    def list_flags(self) -> list[dict[str, Any]]:
        return [
            {
                "key": fd.key,
                "enabled": self.enabled(fd.key),
                "default": fd.default,
                "grayscale_pct": fd.grayscale_pct,
                "description": fd.description,
                "category": fd.category,
            }
            for fd in self._definitions.values()
        ]


# ── 全局单例 ────────────────────────────────────────────────
flags = FeatureFlags()

# 注册所有特性开关
flags.register("react_agent_v2", default=False,
               description="ReAct Agent V2 — 多轮自主推理",
               grayscale_pct=0, category="agent")

flags.register("enhanced_analysis", default=True,
               description="LLM 增强分析 (Phase 5)",
               grayscale_pct=100, category="llm")

flags.register("alert_agent", default=True,
               description="行中告警 Agent",
               grayscale_pct=100, category="live")

flags.register("rag_retrieval", default=False,
               description="RAG 知识库检索增强",
               grayscale_pct=20, category="rag")

flags.register("mcp_tools", default=False,
               description="MCP 外部工具 (天气/海拔/医院)",
               grayscale_pct=20, category="mcp")

flags.register("langgraph_orchestrator", default=True,
               description="LangGraph 编排器 (替代顺序流水线)",
               grayscale_pct=100, category="agent")

flags.register("supervisor_agent", default=False,
               description="Supervisor 多 Agent 编排",
               grayscale_pct=0, category="agent")

flags.register("cache_l2_redis", default=True,
               description="L2 Redis 缓存层",
               grayscale_pct=100, category="cache")

flags.register("ip_whitelist", default=False,
               description="IP 白名单 (Phase C 灰度)",
               grayscale_pct=0, category="security")

flags.register("websocket_events", default=True,
               description="WebSocket 事件推送",
               grayscale_pct=100, category="events")
