"""规则加载器 — 从 YAML 文件加载风险规则."""

from pathlib import Path

import yaml


class RuleLoader:
    def __init__(self, rules_path: str | Path):
        self.rules_path = Path(rules_path)

    def load(self) -> dict:
        with open(self.rules_path, "r", encoding="utf-8") as f:
            return yaml.safe_load(f)

    def reload(self) -> dict:
        return self.load()
