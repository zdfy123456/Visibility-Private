"""Admin API — Phase C 灰度: 用量监控 + 准确率验证."""

import json
from pathlib import Path

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.core.auth import require_role
from app.core.logging import get_logger
from app.observability.dashscope_monitor import get_usage_summary
from app.schemas.common import APIResponse

logger = get_logger(__name__)

router = APIRouter(prefix="/api/admin", tags=["admin"])

GOLDEN_DATASET_PATH = Path(__file__).parent.parent.parent / "data" / "golden_dataset.json"


# ── DashScope 用量 ────────────────────────────────────────


class UsageSummaryResponse(BaseModel):
    monthly_cost_cny: float
    monthly_budget_cny: float
    budget_ratio: float
    monthly_tokens_input: int
    monthly_tokens_output: int
    monthly_tokens_total: int
    pricing_model: str


@router.get("/dashscope/usage")
async def dashscope_usage(user: dict = Depends(require_role("admin"))):
    """DashScope 当月用量摘要 (需 admin 角色)."""
    return APIResponse(success=True, code="OK", data=get_usage_summary())


# ── 准确率验证 ─────────────────────────────────────────────


class AccuracyFieldResult(BaseModel):
    field: str
    value_expected: object  # ground truth
    value_actual: object    # LLM 提取值
    match: bool
    category: str  # exact_match | numeric_tolerance | boolean


class GoldenSetResult(BaseModel):
    index: int
    source: str
    field_results: list[AccuracyFieldResult]
    accuracy: float  # 0.0 – 1.0 per this sample


class AccuracyReport(BaseModel):
    overall_accuracy: float  # 0.0 – 1.0
    per_field: dict[str, float]  # field_name → accuracy
    samples: list[GoldenSetResult]


@router.get("/validate/report")
async def validate_report(user: dict = Depends(require_role("admin"))):
    """返回最近一次验证报告 (内存中)."""
    report = _last_report
    if report is None:
        return APIResponse(
            success=False, code="NO_REPORT",
            message="尚未运行准确率验证, 请先 POST /api/admin/validate/golden",
        )
    return APIResponse(success=True, code="OK", data=report)


@router.post("/validate/golden")
async def validate_golden(user: dict = Depends(require_role("admin"))):
    """对 golden_dataset 运行准确率验证。

    逐条用 LLM 提取结构化数据, 与人工标注对比, 返回逐字段准确率报告。
    """
    global _last_report

    if not GOLDEN_DATASET_PATH.exists():
        return APIResponse(
            success=False, code="GOLDEN_NOT_FOUND",
            message=f"Golden dataset 未找到: {GOLDEN_DATASET_PATH}",
        )

    with open(GOLDEN_DATASET_PATH, encoding="utf-8") as f:
        golden = json.load(f)

    samples = golden.get("samples", [])
    if not samples:
        return APIResponse(success=False, code="EMPTY_DATASET", message="Golden dataset 为空")

    from app.services.accuracy_validator import AccuracyValidator
    from app.services.llm_extractor import LLMExtractorTool

    validator = AccuracyValidator()
    extractor = LLMExtractorTool()

    total_fields = 0
    total_matches = 0
    per_field_counts: dict[str, int] = {}
    per_field_matches: dict[str, int] = {}
    sample_results: list[GoldenSetResult] = []

    for idx, sample in enumerate(samples):
        raw_text = sample["raw_text"]
        expected = sample["expected_output"]

        result = await extractor._do_extract(raw_text)
        actual = result.data if result.success else {}

        field_results = validator.validate(expected, actual)
        api_field_results = [
            AccuracyFieldResult(
                field=fr.field,
                value_expected=fr.value_expected,
                value_actual=fr.value_actual,
                match=fr.match,
                category=fr.category,
            )
            for fr in field_results
        ]

        matches = sum(1 for fr in field_results if fr.match)
        total = len(field_results)
        total_fields += total
        total_matches += matches

        for fr in field_results:
            per_field_counts[fr.field] = per_field_counts.get(fr.field, 0) + 1
            if fr.match:
                per_field_matches[fr.field] = per_field_matches.get(fr.field, 0) + 1

        sample_results.append(GoldenSetResult(
            index=idx,
            source=sample.get("source", "unknown"),
            field_results=api_field_results,
            accuracy=matches / max(total, 1),
        ))

    per_field_acc = {
        f: per_field_matches.get(f, 0) / max(per_field_counts.get(f, 1), 1)
        for f in per_field_counts
    }

    report = AccuracyReport(
        overall_accuracy=total_matches / max(total_fields, 1),
        per_field=per_field_acc,
        samples=sample_results,
    )
    _last_report = report.model_dump()

    logger.info(
        "accuracy_validation_complete",
        samples=len(samples),
        overall_accuracy=f"{report.overall_accuracy:.2%}",
    )

    return APIResponse(success=True, code="OK", data=_last_report)


# 内存中缓存的最近一次报告
_last_report: dict | None = None
