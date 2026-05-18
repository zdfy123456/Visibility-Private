"""规则加载器 — 从 YAML 文件加载风险规则，内置缓存."""

from pathlib import Path

import yaml


class RuleLoader:
    def __init__(self, rules_path: str | Path):
        self.rules_path = Path(rules_path)
        self._cache: dict | None = None
        self._cache_mtime: float = 0.0

    def load(self) -> dict:
        """加载规则（带文件 mtime 缓存，自动热更新）。"""
        mtime = self.rules_path.stat().st_mtime
        if self._cache is not None and mtime == self._cache_mtime:
            return self._cache
        with open(self.rules_path, "r", encoding="utf-8") as f:
            self._cache = yaml.safe_load(f) or {}
        self._cache_mtime = mtime
        return self._cache

    def reload(self) -> dict:
        """强制重新加载规则（清除缓存）。"""
        self._cache = None
        return self.load()
