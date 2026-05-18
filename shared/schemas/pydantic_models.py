"""
银发行程风险裁判系统 — 前后端共享 Pydantic 模型
自动生成于 specs/*.json (2026-05-13)
与 shared/types/index.ts 字段完全一致

每个模型包含: 字段定义 + validator + ConfigDict + example payload
"""

from __future__ import annotations

import re
from datetime import datetime
from enum import Enum
from typing import Annotated, Any, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    field_validator,
)

# ─── 枚举 ─────────────────────────────────────────────────


class RiskLevel(str, Enum):
    SELLABLE = "可售"
    CONTROLLABLE = "风险可控"
    HIGH_RISK = "高风险"
    UNSELLABLE = "不可售"


class AgeGroup(str, Enum):
    EMPTY = ""
    G60_65 = "60-65"
    G65_70 = "65-70"
    G70_75 = "70-75"
    G75_80 = "75-80"
    G80_PLUS = "80+"


class DimensionKey(str, Enum):
    PHYSICAL = "physical"
    MEDICAL = "medical"
    DIGNITY = "dignity"
    LIABILITY = "liability"
    EXPERIENCE = "experience"


class FixTarget(str, Enum):
    PHYSICAL = "physical"
    MEDICAL = "medical"
    DIGNITY = "dignity"
    LIABILITY = "liability"
    EXPERIENCE = "experience"
    ITINERARY = "itinerary"


class ItineraryStatus(str, Enum):
    UPLOADED = "uploaded"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


# ─── 常量 ─────────────────────────────────────────────────

DIMENSION_WEIGHTS: dict[DimensionKey, float] = {
    DimensionKey.PHYSICAL: 0.25,
    DimensionKey.MEDICAL: 0.30,
    DimensionKey.DIGNITY: 0.20,
    DimensionKey.LIABILITY: 0.15,
    DimensionKey.EXPERIENCE: 0.10,
}

DIMENSION_LABELS: dict[DimensionKey, str] = {
    DimensionKey.PHYSICAL: "体力风险",
    DimensionKey.MEDICAL: "医疗风险",
    DimensionKey.DIGNITY: "尊严风险",
    DimensionKey.LIABILITY: "责任风险",
    DimensionKey.EXPERIENCE: "体验风险",
}

RISK_THRESHOLD_MAP: dict[RiskLevel, str] = {
    RiskLevel.SELLABLE: "0-20",
    RiskLevel.CONTROLLABLE: "21-45",
    RiskLevel.HIGH_RISK: "46-70",
    RiskLevel.UNSELLABLE: "71-100",
}

HHMM_PATTERN = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

# ─── 核心领域模型 ─────────────────────────────────────────


class DailySchedule(BaseModel):
    """每日行程明细 — specs/llm_output_schema.json#/properties/daily_schedules/items"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "day": 1,
                "activities": "抵达昆明，入住酒店",
                "walking_meters": 1500,
                "start_time": "09:00",
            }
        }
    )

    day: int = Field(ge=1, description="第几天")
    activities: str = Field(description="当日活动描述")
    walking_meters: float = Field(ge=0, description="当日步行距离(米)")
    start_time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$", description="出发时间(HH:MM)")

    @field_validator("walking_meters", mode="before")
    @classmethod
    def coerce_walking(cls, v: Any) -> float:
        return float(v) if v is not None else 0.0


class StructuredItinerary(BaseModel):
    """
    LLM 提取的结构化行程数据
    字段名与 specs/llm_output_schema.json 完全一致
    """

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "trip_name": "云南丽江五日游",
                "total_days": 5,
                "max_altitude": 2400,
                "max_daily_walking_meters": 3500,
                "max_consecutive_active_days": 3,
                "avg_free_time_hours": 2.5,
                "daily_avg_sites": 3,
                "earliest_departure_time": "07:30",
                "has_rest_day": True,
                "nearest_hospital_km": 5,
                "medical_access_guaranteed": True,
                "has_emergency_procedure": True,
                "has_forced_shopping": False,
                "room_sharing_forced": False,
                "has_senior_meal_option": True,
                "insurance_included": True,
                "has_24h_service": True,
                "extraction_confidence": 0.95,
                "daily_schedules": [],
            }
        }
    )

    trip_name: str = Field(min_length=1, description="行程名称")
    total_days: int = Field(ge=1, le=90, description="总天数")
    max_altitude: float | None = Field(default=None, description="最高海拔(米). K001/K005 依赖")
    max_daily_walking_meters: float | None = Field(default=None, description="单日最大步行距离(米). P001/P002 依赖")
    max_consecutive_active_days: int | None = Field(default=None, description="最长连续活动天数. P003/P004 依赖")
    avg_free_time_hours: float | None = Field(default=None, description="日均自由时间(小时). E003 依赖")
    daily_avg_sites: float | None = Field(default=None, description="日均景点数. D004/E001 依赖")
    earliest_departure_time: Annotated[str | None, StringConstraints(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")] = Field(
        default=None, description="最早出发时间(HH:MM). E002/S003 依赖"
    )
    has_rest_day: bool | None = Field(default=None, description="是否有休息日. P005/E004 依赖")
    nearest_hospital_km: float | None = Field(default=None, description="最近医院距离(公里). K005/M001 依赖")
    medical_access_guaranteed: bool | None = Field(default=None, description="医疗可达保障. K003/M003 依赖")
    has_emergency_procedure: bool | None = Field(default=None, description="是否有应急预案. K004/L002 依赖")
    has_forced_shopping: bool | None = Field(default=None, description="是否含强制购物. K002 依赖")
    room_sharing_forced: bool | None = Field(default=None, description="是否强制拼房. D001 依赖")
    has_senior_meal_option: bool | None = Field(default=None, description="是否有老年餐选项. D002 依赖")
    insurance_included: bool | None = Field(default=None, description="是否包含保险. L001 依赖")
    has_24h_service: bool | None = Field(default=None, description="是否有24小时服务. D003/L003 依赖")
    extraction_confidence: float = Field(default=1.0, ge=0, le=1, description="LLM 提取置信度 (0-1)")
    daily_schedules: list[DailySchedule] = Field(default_factory=list, description="每日行程明细")

    @field_validator("earliest_departure_time")
    @classmethod
    def validate_time_format(cls, v: str | None) -> str | None:
        if v is not None and not HHMM_PATTERN.match(v):
            raise ValueError(f"时间格式必须为 HH:MM, 收到: {v}")
        return v


class DimensionScores(BaseModel):
    """5 维风险评分 — specs/interfaces/risk_engine.json#/output/properties/dimension_scores"""

    model_config = ConfigDict(
        json_schema_extra={"example": {"physical": 25, "medical": 10, "dignity": 0, "liability": 0, "experience": 0}}
    )

    physical: float = Field(default=0, ge=0, le=100, description="体力风险分 (权重 25%)")
    medical: float = Field(default=0, ge=0, le=100, description="医疗风险分 (权重 30%)")
    dignity: float = Field(default=0, ge=0, le=100, description="尊严风险分 (权重 20%)")
    liability: float = Field(default=0, ge=0, le=100, description="责任风险分 (权重 15%)")
    experience: float = Field(default=0, ge=0, le=100, description="体验风险分 (权重 10%)")


class KillRule(BaseModel):
    """一票否决规则 — specs/interfaces/risk_engine.json#/output/properties/triggered_kill_rules"""

    model_config = ConfigDict(
        json_schema_extra={"example": {"rule_id": "K001", "reason": "行程最高海拔 5200m 超过 3500m 安全上限"}}
    )

    rule_id: str = Field(min_length=1, description="规则 ID")
    reason: str = Field(min_length=1, description="触发原因描述")


class DimensionRule(BaseModel):
    """维度评分规则明细"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {"rule_id": "P001", "dimension": "physical", "score": 15, "chronic_bonus_applied": False}
        }
    )

    rule_id: str
    dimension: DimensionKey
    score: float = Field(ge=0, le=100)
    chronic_bonus_applied: bool = False


class StackingRisk(BaseModel):
    """风险叠加 — specs/interfaces/risk_engine.json#/output/properties/stacking_risks"""

    model_config = ConfigDict(
        json_schema_extra={"example": {"bonus_score": 10, "description": "高海拔 + 长步行 + 连续3天无休 → 叠加风险"}}
    )

    bonus_score: float = Field(ge=0, description="叠加额外分数")
    description: str = Field(min_length=1, description="叠加风险描述")


class UnsellableSegment(BaseModel):
    """不可售行程段落 — specs/interfaces/report_generator.json#/properties/unsellable_segments"""

    model_config = ConfigDict(
        json_schema_extra={"example": {"day": 3, "reason": "海拔超过 3500m", "segment_detail": "第三天: 玉龙雪山大索道登顶 4506m"}}
    )

    day: int = Field(ge=1, description="第几天")
    reason: str = Field(min_length=1, description="不可售原因")
    segment_detail: str = Field(min_length=1, description="段落详情")


class FixSuggestion(BaseModel):
    """改进建议 — specs/interfaces/report_generator.json#/properties/fix_suggestions"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {"target": "physical", "suggestion": "减少单日步行距离至 3000m 以下", "expected_score_reduction": 15}
        }
    )

    target: FixTarget = Field(description="改进目标维度")
    suggestion: str = Field(min_length=1, description="具体改进建议")
    expected_score_reduction: float | None = Field(default=None, ge=0, description="预计降低风险分数")
    rule_ids_addressed: list[str] | None = Field(default=None, description="所解决的规则 ID")


class RiskAssessResult(BaseModel):
    """风险评估完整结果 — specs/interfaces/risk_engine.json#/output"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "risk_level": "风险可控",
                "overall_score": 35,
                "dimension_scores": {"physical": 25, "medical": 10, "dignity": 0, "liability": 0, "experience": 0},
                "triggered_kill_rules": [],
                "triggered_dimension_rules": [],
                "stacking_risks": [],
                "risk_threshold_map": {"可售": "0-20", "风险可控": "21-45", "高风险": "46-70", "不可售": "71-100"},
            }
        }
    )

    risk_level: RiskLevel
    overall_score: float = Field(ge=0, le=100, description="总风险分数")
    dimension_scores: DimensionScores
    triggered_kill_rules: list[KillRule] = Field(default_factory=list)
    triggered_dimension_rules: list[DimensionRule] = Field(default_factory=list)
    stacking_risks: list[StackingRisk] = Field(default_factory=list)
    risk_threshold_map: dict[str, str] = Field(
        default_factory=lambda: {k.value: v for k, v in RISK_THRESHOLD_MAP.items()}
    )


# ─── 报告模型 ─────────────────────────────────────────────


class RiskReport(BaseModel):
    """完整风险报告 — specs/interfaces/report_generator.json + api_contracts/report.json"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "itinerary_id": "550e8400-e29b-41d4-a716-446655440000",
                "trip_name": "云南丽江五日游",
                "total_days": 5,
                "risk_level": "风险可控",
                "overall_score": 35,
                "dimension_scores": {"physical": 25, "medical": 10, "dignity": 0, "liability": 0, "experience": 0},
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "worst_case_warnings": ["建议确保行程中有足够休息时间"],
                "unsellable_segments": [],
                "fix_suggestions": [
                    {"target": "physical", "suggestion": "减少单日步行距离至 3000m 以下", "expected_score_reduction": 15}
                ],
                "summary_text": "该行程整体风险可控，体力维度存在中等风险。",
                "generated_at": "2026-05-13T10:30:00+08:00",
            }
        }
    )

    itinerary_id: UUID
    trip_name: str
    total_days: int = Field(ge=1, description="总天数")
    risk_level: RiskLevel
    overall_score: float = Field(ge=0, le=100)
    dimension_scores: DimensionScores
    triggered_kill_rules: list[KillRule] = Field(default_factory=list)
    stacking_risks: list[StackingRisk] = Field(default_factory=list)
    worst_case_warnings: list[str] = Field(default_factory=list)
    unsellable_segments: list[UnsellableSegment] = Field(default_factory=list)
    fix_suggestions: list[FixSuggestion] = Field(default_factory=list)
    summary_text: str = Field(default="")
    generated_at: datetime = Field(default_factory=datetime.now)


# ─── 行程模型 ─────────────────────────────────────────────


class Itinerary(BaseModel):
    """行程记录 — specs/api_contracts/upload.json#/get_itinerary"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "title": "云南丽江五日游",
                "original_filename": "云南五日游行程.docx",
                "status": "completed",
                "age_group": "65-70",
                "health_tags": ["高血压", "关节炎"],
                "created_at": "2026-05-13T09:00:00+08:00",
            }
        }
    )

    id: UUID
    title: str
    original_filename: str
    status: ItineraryStatus
    age_group: AgeGroup | None = None
    health_tags: list[str] = Field(default_factory=list)
    created_at: datetime


# ─── API 统一信封 ────────────────────────────────────────


class PaginationMeta(BaseModel):
    page: int = Field(ge=1, default=1)
    limit: int = Field(ge=1, le=100, default=20)
    total: int = Field(ge=0, default=0)


class APIResponse(BaseModel):
    """统一响应信封 — CLAUDE.md 'API 响应统一信封'"""

    model_config = ConfigDict(arbitrary_types_allowed=True)

    success: bool = True
    data: Any | None = None
    error: str | None = None
    meta: PaginationMeta | None = None

    @classmethod
    def ok(cls, data: Any, meta: PaginationMeta | None = None) -> "APIResponse":
        return cls(success=True, data=data, error=None, meta=meta)

    @classmethod
    def fail(cls, error: str) -> "APIResponse":
        return cls(success=False, data=None, error=error, meta=None)


# ─── API 请求/响应模型 ───────────────────────────────────


class UploadResponseData(BaseModel):
    """POST /api/upload response_200"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {"itinerary_id": "550e8400-e29b-41d4-a716-446655440000", "status": "uploaded"}
        }
    )

    itinerary_id: UUID
    status: ItineraryStatus


class DeleteItineraryData(BaseModel):
    """DELETE /api/itineraries/{id} response_200"""

    deleted: Literal[True] = True


class AssessResponseData(RiskAssessResult):
    """POST /api/assess/{id} / GET /api/assess/{id} response_200"""

    itinerary_id: UUID
    fix_suggestions: list[FixSuggestion] = Field(default_factory=list)
    summary_text: str = Field(default="")


# ─── 工具接口模型 ─────────────────────────────────────────


class ToolResult(BaseModel):
    """Agent 工具统一结果信封"""

    success: bool = True
    data: Any | None = None
    error: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class DocumentParserInput(BaseModel):
    """文件解析输入 — specs/interfaces/document_parser.json"""

    file_path: str = Field(min_length=1, description="上传文件的临时路径")
    original_filename: str | None = Field(default=None, description="原始文件名")


class DocumentParserOutput(BaseModel):
    """文件解析输出"""

    raw_text: str = Field(min_length=1, description="提取的纯文本")
    page_count: int | None = Field(default=None, ge=1)
    parse_duration_ms: float | None = Field(default=None)


class LLMExtractorInput(BaseModel):
    """LLM 提取输入 — specs/interfaces/llm_extractor.json"""

    raw_text: str = Field(min_length=1, description="经 PII 剥离后的纯文本")
    health_tags: list[str] = Field(default_factory=list, description="客群慢病标签")


class RiskEngineInput(BaseModel):
    """规则引擎输入 — specs/interfaces/risk_engine.json"""

    structured_data: StructuredItinerary
    health_tags: list[str] = Field(default_factory=list)


class ReportGeneratorInput(BaseModel):
    """报告生成输入 — specs/interfaces/report_generator.json"""

    risk_result: RiskAssessResult
    structured_data: StructuredItinerary
    itinerary_id: UUID
    original_filename: str | None = None


class ReportGeneratorOutput(BaseModel):
    """报告生成输出"""

    report_json: RiskReport
    report_html: str


class AgentPipelineInput(BaseModel):
    """全链路流水线输入 — specs/interfaces/agent_pipeline.json"""

    file_path: str = Field(min_length=1)
    original_filename: str = Field(min_length=1)
    age_group: AgeGroup | None = None
    health_tags: list[str] = Field(default_factory=list)


class AgentPipelineOutput(BaseModel):
    """全链路流水线输出"""

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "itinerary_id": "550e8400-e29b-41d4-a716-446655440000",
                "risk_level": "风险可控",
                "overall_score": 35,
                "dimension_scores": {"physical": 25, "medical": 10, "dignity": 0, "liability": 0, "experience": 0},
                "triggered_kill_rules": [],
                "stacking_risks": [],
                "fix_suggestions": [{"target": "physical", "suggestion": "减少单日步行距离至 3000m 以下"}],
            }
        }
    )

    itinerary_id: UUID
    risk_level: RiskLevel
    overall_score: float = Field(ge=0, le=100)
    dimension_scores: DimensionScores
    triggered_kill_rules: list[KillRule] = Field(default_factory=list)
    stacking_risks: list[StackingRisk] = Field(default_factory=list)
    fix_suggestions: list[FixSuggestion] = Field(default_factory=list)
