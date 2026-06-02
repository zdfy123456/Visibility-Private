"""规则分块器 — 将 rules.yaml 条目转为语义化 Chunk."""

from typing import Any, ClassVar

import yaml

from app.rag.chunker.base import BaseChunker, Chunk


class RuleChunker(BaseChunker):
    """YAML 规则分块器.

    将 rules.yaml 中的每条规则独立分块，附维度/严重度元数据。
    同时支持将任意文本按 token 窗口滑动分块。
    """

    async def chunk(
        self, text: str, metadata: dict[str, Any] | None = None
    ) -> list[Chunk]:
        """尝试按 YAML 解析；回退为滑动窗口文本分块."""
        try:
            rules = yaml.safe_load(text)
            if isinstance(rules, dict) and any(
                k in rules for k in ("kill_rules", "dimension_rules", "stacking_rules")
            ):
                return self._chunk_yaml_rules(rules, metadata or {})
        except yaml.YAMLError:
            pass
        return self._chunk_text(text, metadata or {})

    def _chunk_yaml_rules(
        self, rules: dict[str, Any], meta: dict[str, Any]
    ) -> list[Chunk]:
        """YAML 规则树 → 扁平 Chunk 列表."""
        chunks: list[Chunk] = []
        version = meta.get("version", "1.0")
        idx = 0

        idx = self._collect_kill_rules(rules, chunks, idx, version)
        idx = self._collect_dimension_rules(rules, chunks, idx, version)
        idx = self._collect_stacking_rules(rules, chunks, idx, version)
        self._collect_fix_suggestions(rules, chunks, idx, version)

        return chunks

    def _collect_kill_rules(
        self, rules: dict[str, Any], chunks: list[Chunk], idx: int, version: str
    ) -> int:
        for rule in rules.get("kill_rules", []):
            rule_id = rule.get("id", f"K{idx:03d}")
            reason = rule.get("reason", "")
            condition = rule.get("condition", {})
            text = f"[一票否决] {rule_id}: {reason}\n触发条件: {condition}"
            chunks.append(
                Chunk(
                    chunk_index=idx,
                    chunk_text=text,
                    token_count=self._estimate_tokens(text),
                    source_id=rule_id,
                    source_type="rule",
                    source_version=version,
                    dimension="kill",
                    severity="high",
                    meta={"condition": condition, "reason": reason, "rule_type": "kill"},
                )
            )
            idx += 1
        return idx

    DIMENSION_ZH: ClassVar[dict[str, str]] = {
        "physical": "体力", "medical": "医疗", "dignity": "尊严",
        "liability": "责任", "experience": "体验",
    }

    def _collect_dimension_rules(
        self, rules: dict[str, Any], chunks: list[Chunk], idx: int, version: str
    ) -> int:
        dim_rules = rules.get("dimension_rules", {})
        for dim_key, rule_list in dim_rules.items():
            dim_name = self.DIMENSION_ZH.get(dim_key, dim_key)
            for rule in rule_list:
                rule_id = rule.get("id", f"{dim_key[:1].upper()}{idx:03d}")
                score = rule.get("score", 0)
                condition = rule.get("condition", {})
                bonus = rule.get("chronic_bonus", {})
                parts = [
                    f"[{dim_name}维度] {rule_id}: +{score}分",
                    f"条件: {condition}",
                ]
                if bonus:
                    parts.append(f"慢病加成: {bonus}")
                text = "\n".join(parts)
                severity = "high" if score >= 25 else "medium" if score >= 15 else "low"
                chunks.append(
                    Chunk(
                        chunk_index=idx,
                        chunk_text=text,
                        token_count=self._estimate_tokens(text),
                        source_id=rule_id,
                        source_type="rule",
                        source_version=version,
                        dimension=dim_key,
                        severity=severity,
                        meta={
                            "condition": condition,
                            "score": score,
                            "chronic_bonus": bonus,
                            "rule_type": "dimension",
                        },
                    )
                )
                idx += 1
        return idx

    def _collect_stacking_rules(
        self, rules: dict[str, Any], chunks: list[Chunk], idx: int, version: str
    ) -> int:
        for rule in rules.get("stacking_rules", []):
            rule_id = rule.get("id", f"S{idx:03d}")
            desc = rule.get("description", "")
            conditions = rule.get("conditions", [])
            bonus = rule.get("bonus_score", 0)
            text = f"[风险叠加] {rule_id}: {desc} (+{bonus}分)\n组合条件:\n"
            for i, cond in enumerate(conditions, 1):
                text += f"  {i}. {cond}\n"
            chunks.append(
                Chunk(
                    chunk_index=idx,
                    chunk_text=text.strip(),
                    token_count=self._estimate_tokens(text),
                    source_id=rule_id,
                    source_type="rule",
                    source_version=version,
                    dimension="stacking",
                    severity="high",
                    meta={
                        "conditions": conditions,
                        "bonus_score": bonus,
                        "description": desc,
                        "rule_type": "stacking",
                    },
                )
            )
            idx += 1
        return idx

    def _collect_fix_suggestions(
        self, rules: dict[str, Any], chunks: list[Chunk], idx: int, version: str
    ) -> None:
        fixes = rules.get("fix_suggestions", {})
        for dim_key, suggestions in fixes.items():
            dim_name = self.DIMENSION_ZH.get(dim_key, dim_key)
            for s in suggestions:
                text = f"[改进建议-{dim_name}] {s.get('suggestion','')} (预计减分: {s.get('expected_score_reduction',0)})"
                chunks.append(
                    Chunk(
                        chunk_index=idx,
                        chunk_text=text,
                        token_count=self._estimate_tokens(text),
                        source_id=f"FIX_{dim_key}_{idx}",
                        source_type="fix_suggestion",
                        source_version=version,
                        dimension=dim_key,
                        severity="low",
                        meta={
                            "suggestion": s.get("suggestion", ""),
                            "expected_score_reduction": s.get("expected_score_reduction", 0),
                            "rule_type": "fix_suggestion",
                        },
                    )
                )
                idx += 1

    def _chunk_text(
        self, text: str, meta: dict[str, Any]
    ) -> list[Chunk]:
        """通用滑动窗口文本分块 (chars, 回退用)."""
        chunks: list[Chunk] = []
        if not text.strip():
            return chunks

        source_id = meta.get("source_id", "text")
        source_type = meta.get("source_type", "unknown")
        version = meta.get("version", "1.0")

        sentences = self._split_sentences(text)
        idx = 0
        window: list[str] = []
        window_len = 0

        for sentence in sentences:
            sent_len = len(sentence)
            if window_len + sent_len > self.chunk_size and window:
                chunk_text = "".join(window)
                chunks.append(
                    Chunk(
                        chunk_index=idx,
                        chunk_text=chunk_text,
                        token_count=self._estimate_tokens(chunk_text),
                        source_id=f"{source_id}_c{idx}",
                        source_type=source_type,
                        source_version=version,
                        meta=meta,
                    )
                )
                idx += 1
                overlap_start = max(0, len(window) - self.overlap)
                window = window[overlap_start:]
                window_len = sum(len(w) for w in window)
            window.append(sentence)
            window_len += sent_len

        if window:
            chunk_text = "".join(window)
            chunks.append(
                Chunk(
                    chunk_index=idx,
                    chunk_text=chunk_text,
                    token_count=self._estimate_tokens(chunk_text),
                    source_id=f"{source_id}_c{idx}",
                    source_type=source_type,
                    source_version=version,
                    meta=meta,
                )
            )
        return chunks

    @staticmethod
    def _split_sentences(text: str) -> list[str]:
        """按中英文句末标点分句."""
        import re

        parts = re.split(r"(?<=[。！？.!?\n])\s*", text)
        return [p for p in parts if p.strip()]
