"""Tool registry composition for assessment pipelines."""

import os
from pathlib import Path

import yaml

from app.agent import RiskEngineTool
from app.agent.langgraph_orchestrator import OrchestratorConfig
from app.agent.registry import ToolRegistry
from app.config import settings
from app.engine.rule_loader import RuleLoader
from app.services.document_parser import DocumentParserTool
from app.services.llm_extractor import LLMExtractorTool
from app.services.report_generator import ReportGeneratorTool

_DATA_DIR = Path(__file__).parent.parent.parent / "data"
_RULES_PATH = _DATA_DIR / "rules.yaml"
_CONFIG_PATH = _DATA_DIR / "agent_config.yaml"
_rule_loader: RuleLoader | None = None


def get_rule_loader() -> RuleLoader:
    """Return the shared RuleLoader instance."""
    global _rule_loader
    if _rule_loader is None:
        _rule_loader = RuleLoader(rules_path=_RULES_PATH)
    return _rule_loader


def load_orchestrator_config() -> OrchestratorConfig:
    """Load orchestrator config from YAML and environment variables."""
    cfg = OrchestratorConfig()

    env_engine = os.environ.get("ORCHESTRATOR", "").strip()
    if env_engine:
        cfg.orchestrator = env_engine
        return cfg

    if _CONFIG_PATH.exists():
        try:
            with open(_CONFIG_PATH, encoding="utf-8") as fh:
                data = yaml.safe_load(fh)
            orch = (data or {}).get("orchestrator", {})
            if isinstance(orch, dict):
                cfg.orchestrator = orch.get("engine", "langgraph")
                cfg.graph_debug = orch.get("graph_debug", False)
                cfg.rag_enabled = orch.get("rag_enabled", False)
                cfg.confidence_threshold = float(orch.get("confidence_threshold", 0.6))
            agent_section = (data or {}).get("agent", {})
            cfg.max_retries = int(agent_section.get("max_retries", 2))
        except Exception:
            pass

    return cfg


def build_tool_registry(**kwargs) -> ToolRegistry:
    """Build a stateless tool registry for one assessment pipeline run."""
    loader = get_rule_loader()
    registry = ToolRegistry()
    registry.register(DocumentParserTool())
    registry.register(LLMExtractorTool(
        api_key=settings.DASHSCOPE_API_KEY,
        model=settings.DASHSCOPE_MODEL,
    ))
    registry.register(RiskEngineTool(rule_loader=loader))
    registry.register(ReportGeneratorTool(rule_loader=loader))
    return registry
