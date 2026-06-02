"""报告生成服务 -- risk_result -> JSON/HTML/Markdown/PDF 报告.

改进建议从 rules.yaml 的 fix_suggestions 节加载 (零代码新增维度/建议)。
"""
import html as _html_module
from datetime import UTC, datetime
from io import BytesIO
from pathlib import Path
from typing import Any, ClassVar

from app.agent.base import BaseTool, ToolResult
from app.application.reporting import build_sri_profile
from app.engine.rule_loader import RuleLoader

DIMENSION_LABELS: dict[str, str] = {
    "physical": "体力风险", "medical": "医疗风险",
    "dignity": "尊严风险", "liability": "责任风险",
    "experience": "体验风险"
}

ENTERPRISE_RISK_CATEGORIES: list[tuple[str, str, str, int]] = [
    ("physiological_risk", "Physiological Risk", "physical", 0),
    ("cardiovascular_risk", "Cardiovascular Risk", "medical", 1),
    ("cognitive_risk", "Cognitive Risk", "dignity", 1),
    ("mobility_risk", "Mobility Risk", "physical", 2),
    ("medication_risk", "Medication Risk", "medical", 1),
    ("transportation_risk", "Transportation Risk", "liability", 1),
    ("environmental_risk", "Environmental Risk", "experience", 2),
    ("climate_risk", "Climate Risk", "experience", 2),
    ("infectious_disease_exposure", "Infectious Disease Exposure", "medical", 0),
    ("insurance_claim_risk", "Insurance Claim Risk", "liability", 2),
    ("financial_fraud_risk", "Financial Fraud Risk", "liability", 0),
    ("geopolitical_risk", "Geopolitical Risk", "liability", 1),
    ("hospitality_infrastructure_risk", "Hospitality Infrastructure Risk", "experience", 1),
    ("emergency_response_risk", "Emergency Response Risk", "medical", 2),
    ("digital_literacy_risk", "Digital Literacy Risk", "dignity", 0),
]

JOURNEY_STAGES: list[str] = [
    "Pre-Departure",
    "Airport Transit",
    "Flight Exposure",
    "Immigration",
    "Hotel Stay",
    "Ground Transportation",
    "Tourism Activity",
    "Medical Incident",
    "Emergency Escalation",
    "Return Journey",
]

BENCHMARK_MARKETS: list[dict[str, Any]] = [
    {
        "market": "Singapore",
        "healthcare_accessibility": 92,
        "mobility_readiness": 88,
        "emergency_response_maturity": 90,
        "aging_friendly_infrastructure": 86,
        "insurance_sophistication": 91,
    },
    {
        "market": "Japan",
        "healthcare_accessibility": 89,
        "mobility_readiness": 84,
        "emergency_response_maturity": 85,
        "aging_friendly_infrastructure": 90,
        "insurance_sophistication": 83,
    },
    {
        "market": "China",
        "healthcare_accessibility": 73,
        "mobility_readiness": 68,
        "emergency_response_maturity": 71,
        "aging_friendly_infrastructure": 66,
        "insurance_sophistication": 62,
    },
    {
        "market": "EU",
        "healthcare_accessibility": 82,
        "mobility_readiness": 79,
        "emergency_response_maturity": 80,
        "aging_friendly_infrastructure": 81,
        "insurance_sophistication": 78,
    },
    {
        "market": "Southeast Asia",
        "healthcare_accessibility": 61,
        "mobility_readiness": 58,
        "emergency_response_maturity": 57,
        "aging_friendly_infrastructure": 55,
        "insurance_sophistication": 54,
    },
]


def _h(text: str) -> str:
    """HTML-escape user-supplied text to prevent XSS."""
    return _html_module.escape(str(text), quote=True)


# 内置回退 — 当 RuleLoader 不可用或 rules.yaml 缺少 fix_suggestions 时使用
_FALLBACK_SUGGESTION_MAP: dict[str, list[dict[str, Any]]] = {
    "physical": [
        {"suggestion": "减少单日最大步行距离至 3000m 以内", "expected_score_reduction": 10},
        {"suggestion": "将最长连续活动天数控制在 3 天以内", "expected_score_reduction": 8},
    ],
    "medical": [
        {"suggestion": "确保最近医院距离在 10km 以内", "expected_score_reduction": 10},
        {"suggestion": "配备随团医护人员", "expected_score_reduction": 8},
    ],
    "dignity": [
        {"suggestion": "取消强制拼房安排", "expected_score_reduction": 10},
        {"suggestion": "提供适老餐食选择", "expected_score_reduction": 8},
    ],
    "liability": [
        {"suggestion": "确保旅游保险覆盖全部行程", "expected_score_reduction": 10},
        {"suggestion": "建立应急预案 (含急救联系人)", "expected_score_reduction": 8},
    ],
    "experience": [
        {"suggestion": "减少日均景点数量至 3 个以内", "expected_score_reduction": 5},
        {"suggestion": "推迟最早出发时间至 8:00 后", "expected_score_reduction": 5},
    ],
}


class ReportGeneratorTool(BaseTool):
    name = "report_generator"
    description = "生成 JSON、HTML、Markdown 和 PDF 格式的风险评估报告"
    input_schema: ClassVar[dict] = {
        "type": "object",
        "properties": {
            "risk_result": {"type": "object"},
            "structured_data": {"type": "object"},
        },
        "required": ["risk_result"],
    }

    def __init__(self, rule_loader: RuleLoader | None = None):
        self._rule_loader = rule_loader

    @property
    def rule_loader(self) -> RuleLoader | None:
        return self._rule_loader

    @rule_loader.setter
    def rule_loader(self, loader: RuleLoader) -> None:
        self._rule_loader = loader

    async def execute(self, risk_result=None, structured_data=None, **kwargs):
        if not risk_result:
            return ToolResult(success=False, error="risk_result is required")
        if not isinstance(risk_result, dict) or not risk_result.get("risk_level"):
            return ToolResult(success=False, error="risk_result missing risk_level")

        sd = structured_data or {}
        trip_name = sd.get("trip_name") or "未知行程"
        total_days = sd.get("total_days") or 0

        summary = self._build_summary_text(risk_result)
        suggestions = risk_result.get("fix_suggestions", [])
        if not suggestions:
            suggestions = self._generate_fix_suggestions(risk_result, sd)

        generated_at = datetime.now(UTC).isoformat()
        formats = set(kwargs.get("formats") or ["json", "html", "markdown", "pdf"])

        report = {
            "itinerary_id": kwargs.get("itinerary_id", ""),
            "trip_name": trip_name,
            "total_days": total_days,
            "structured_data": sd,
            "risk_level": risk_result.get("risk_level", "未知"),
            "overall_score": risk_result.get("overall_score", 0),
            "dimension_scores": risk_result.get("dimension_scores", {}),
            "triggered_kill_rules": risk_result.get("triggered_kill_rules", []),
            "stacking_risks": risk_result.get("stacking_risks", []),
            "worst_case_warnings": risk_result.get("worst_case_warnings", []),
            "unsellable_segments": risk_result.get("unsellable_segments", []),
            "fix_suggestions": suggestions,
            "summary_text": summary,
            "format": "json",
            "generated_at": generated_at,
        }
        report["sri_profile"] = build_sri_profile(report, sd)
        report.update(self._build_enterprise_sections(report))

        data: dict[str, Any] = {"report_json": report}
        if "html" in formats:
            data["report_html"] = self._render_html(report)
        if "markdown" in formats:
            data["report_markdown"] = self._render_markdown(report)
        if "pdf" in formats:
            data["report_pdf"] = self._render_pdf(report)
        return ToolResult(success=True, data=data)

    def _build_summary_text(self, risk_result):
        level = risk_result.get("risk_level", "未知")
        score = risk_result.get("overall_score", 0)
        dims = risk_result.get("dimension_scores", {})
        kills = risk_result.get("triggered_kill_rules", [])
        stacks = risk_result.get("stacking_risks", [])

        parts = [f"行程当前风险评级为 {level}，综合暴露评分 {score}/100"]

        if dims:
            worst = max(dims.items(), key=lambda x: x[1])
            label = DIMENSION_LABELS.get(worst[0], worst[0])
            parts.append(f"主导暴露来源集中在{label}，对应维度评分 {worst[1]}/100")

        for k in kills:
            parts.append(f"已触发一票否决规则 {k.get('rule_id','')}，原因：{k.get('reason','')}")

        for s in stacks:
            parts.append(f"存在组合风险放大效应：{s.get('description','')}（叠加 +{s.get('bonus_score',0)} 分）")

        if level == "可售":
            parts.append("当前控制措施基本能够覆盖银发客群暴露，建议进入常规监控与抽检流程")
        elif level == "风险可控":
            parts.append("建议在上架前完成针对性整改，并将关键风险指标纳入销售前复核")
        elif level == "高风险":
            parts.append("当前不宜直接按照标准银发产品销售，应先压降高暴露环节或调整适配客群")
        elif level == "不可售":
            parts.append("在否决项关闭前不应进入销售或签约阶段，应触发管理层复核与重新评估")

        return "。".join(parts) + "。"

    def _generate_fix_suggestions(self, risk_result, structured_data):
        """从 rules.yaml 的 fix_suggestions 节加载改进建议 (零代码新增)."""
        suggestions: list[dict[str, Any]] = []
        suggestion_map = self._load_suggestion_map()

        kill_target_map = {
            "K001": ("medical", "删除或替换海拔超过 3500m 的黄龙段，改为低海拔景区或设置高原适应日"),
            "K002": ("dignity", "取消购物店停留，保留自愿消费说明并提供不购物替代安排"),
            "K002b": ("dignity", "删除“必须参加”“统一行动”等强制措辞，改为可选模块"),
            "K003": ("medical", "逐日标注最近医院和转运时间，确保关键景区医疗可达"),
            "K004": ("liability", "补充突发疾病、走失、摔倒、高反等应急流程和责任人"),
            "K005": ("medical", "调整住宿或游览路线，确保最近医院距离不超过 50km"),
            "K010": ("liability", "明确 24 小时应急联系人和夜间响应机制"),
        }

        for rule in risk_result.get("triggered_kill_rules", []):
            rule_id = rule.get("rule_id") or rule.get("id") or ""
            target, text = kill_target_map.get(
                rule_id,
                ("liability", f"优先整改一票否决项 {rule_id}: {rule.get('reason', '')}"),
            )
            suggestions.append({
                "target": target,
                "suggestion": text,
                "expected_score_reduction": 20,
            })

        dim_rules = risk_result.get("triggered_dimension_rules", [])
        by_dim: dict[str, list[dict]] = {}
        if dim_rules:
            for r in dim_rules:
                d = r.get("dimension", "")
                by_dim.setdefault(d, []).append(r)
        else:
            dims = risk_result.get("dimension_scores", {})
            for dim, score in dims.items():
                if score >= 20:
                    by_dim.setdefault(dim, []).append({"dimension": dim, "score": score})

        for dim, rules in by_dim.items():
            candidates = suggestion_map.get(dim, [])
            if not candidates:
                continue
            high_score = any(r.get("score", 0) > 10 for r in rules)
            for entry in candidates[:2]:
                reduction = int(entry.get("expected_score_reduction", 5) or 5)
                suggestions.append({
                    "target": dim,
                    "suggestion": entry["suggestion"],
                    "expected_score_reduction": reduction if high_score else max(reduction // 2, 1),
                })

        suggestions.sort(key=lambda x: -int(x["expected_score_reduction"]))
        deduped: list[dict[str, Any]] = []
        seen: set[str] = set()
        for item in suggestions:
            text = str(item.get("suggestion", ""))
            if text in seen:
                continue
            seen.add(text)
            deduped.append(item)
        return deduped[:8]

    def _load_suggestion_map(self) -> dict:
        """从 RuleLoader 加载 fix_suggestions, 不可用时回退内置默认。"""
        if self._rule_loader is not None:
            try:
                rules = self._rule_loader.load()
                return rules.get("fix_suggestions", _FALLBACK_SUGGESTION_MAP)
            except Exception:
                pass
        return _FALLBACK_SUGGESTION_MAP

    def _build_enterprise_sections(self, report: dict) -> dict:
        methodology = self._build_methodology(report)
        sri = self._build_sri_model(report)
        heatmap = self._build_heatmap(report)
        kri_dashboard = self._build_kri_dashboard(report)
        journey_map = self._build_journey_map(report, heatmap)
        scenario_analysis = self._build_scenario_analysis(report, sri)
        benchmark = self._build_benchmarking(report)
        insurance_liability = self._build_insurance_liability(report)
        governance = self._build_governance_model(report)
        destination_intelligence = self._build_destination_intelligence(report)
        medical_accessibility = self._build_medical_accessibility(report)
        transportation_exposure = self._build_transportation_exposure(report)
        emergency_response = self._build_emergency_response(report)
        strategic_recommendations = self._build_strategic_recommendations(report)
        return {
            "report_title": "SILVERSHIELD™ Senior Travel Risk Intelligence System",
            "framework_name": "Silver Mobility Risk Intelligence & Governance Framework",
            "executive_summary": self._build_executive_summary(report, sri, strategic_recommendations),
            "strategic_context": {
                "positioning": "Enterprise-grade senior mobility risk advisory for itinerary approval, supplier governance, and insurance dialogue.",
                "decision_use": "Supports go/no-go decisions, remediation sequencing, underwriting discussions, and audit-ready approval records.",
            },
            "aging_society_context": {
                "statement": "Aging traveler demand increases commercial opportunity while materially elevating physiological, medical, and service-liability exposure.",
                "implication": "Risk discipline must shift from consumer travel advice toward quantified governance, control evidence, and residual-risk ownership.",
            },
            "methodology": methodology,
            "sri": sri,
            "risk_governance": governance,
            "destination_intelligence": destination_intelligence,
            "medical_accessibility": medical_accessibility,
            "transportation_exposure": transportation_exposure,
            "insurance_liability": insurance_liability,
            "emergency_response": emergency_response,
            "risk_heatmap": heatmap,
            "kri_dashboard": kri_dashboard,
            "journey_risk_map": journey_map,
            "scenario_analysis": scenario_analysis,
            "benchmarking": benchmark,
            "strategic_recommendations": strategic_recommendations,
            "legal_disclaimer": [
                "This report is a decision-support artifact based on structured itinerary data, rule-engine outputs, and internal benchmark assumptions.",
                "It does not replace licensed medical diagnosis, legal advice, insurance underwriting, or local emergency authority instructions.",
                "Any material itinerary change, traveler health disclosure update, or destination disruption should trigger report regeneration and governance re-approval.",
            ],
        }

    def _build_methodology(self, report: dict) -> dict:
        return {
            "frameworks": ["ISO 31000", "Enterprise Risk Management (ERM)", "Operational Resilience", "Key Risk Indicators (KRI)"],
            "data_sources": [
                "Structured itinerary fields extracted from uploaded documents",
                "Rules-engine dimension scores, kill rules, and stacking results",
                "Internal reference benchmark model for destination readiness and insurance sophistication",
            ],
            "assumptions": [
                "No external live market feeds are invoked during report generation; benchmarking is reference-model based rather than real-time surveillance.",
                "Where itinerary fields are missing, exposure is conservatively estimated from risk-engine outputs and disclosed as assumed rather than verified.",
                "LLM outputs remain advisory only; final risk disposition is anchored to rule-engine evidence and configured controls.",
            ],
            "scoring_logic": [
                "Probability, impact, and velocity are normalized to a 1-10 advisory scale from dimension scores and itinerary control signals.",
                "Residual risk is calculated after control effectiveness and mitigation effectiveness adjustments.",
                "Priority ranking is driven by residual risk and amplified when kill rules or stacking risks are present.",
            ],
            "formula": "SRI = (Age Factor × Chronic Disease Factor × Mobility Complexity × Climate Exposure × Medical Accessibility Modifier × 18) + (Overall Score × 0.45)",
        }

    def _build_sri_model(self, report: dict) -> dict:
        sd = report.get("structured_data", {})
        dims = report.get("dimension_scores", {})
        age_group = str(sd.get("age_group") or "65-69")
        age_factor_map = {
            "60-64": 1.02,
            "65-69": 1.10,
            "70-74": 1.22,
            "75-79": 1.34,
            "80+": 1.46,
        }
        age_factor = age_factor_map.get(age_group, 1.12)
        chronic_tags = sd.get("health_tags") or []
        chronic_factor = min(1.05 + len(chronic_tags) * 0.09 + float(dims.get("medical", 0)) / 260, 1.52)
        walking = float(sd.get("max_daily_walking_meters") or 0)
        active_days = float(sd.get("max_consecutive_active_days") or 0)
        mobility_complexity = min(1.02 + walking / 9000 + active_days / 14 + float(dims.get("physical", 0)) / 240, 1.66)
        altitude = float(sd.get("max_altitude") or 0)
        climate_exposure = min(1.00 + altitude / 6500 + (0.12 if sd.get("is_overseas") else 0) + float(dims.get("experience", 0)) / 300, 1.48)
        hospital_km = float(sd.get("nearest_hospital_km") or 20)
        medical_accessibility_modifier = min(
            0.88
            + hospital_km / 120
            + (0.08 if sd.get("has_24h_service") is False else 0)
            + (0.06 if not sd.get("medical_access_guaranteed") else 0),
            1.45,
        )
        raw_score = (
            age_factor
            * chronic_factor
            * mobility_complexity
            * climate_exposure
            * medical_accessibility_modifier
            * 18
        ) + float(report.get("overall_score", 0)) * 0.45
        score = round(max(8, min(raw_score, 98)), 1)
        percentile = max(5, min(99, round(score * 1.08)))
        if score <= 25:
            severity = "Low"
            threshold = "0-25"
        elif score <= 45:
            severity = "Medium"
            threshold = "26-45"
        elif score <= 70:
            severity = "High"
            threshold = "46-70"
        else:
            severity = "Critical"
            threshold = "71-100"
        return {
            "score": score,
            "percentile": percentile,
            "severity": severity,
            "threshold": threshold,
            "classification": f"{severity} residual exposure",
            "formula": "Age × Chronic Disease × Mobility × Climate × Medical Accessibility",
            "factors": [
                {"name": "Age Factor", "value": round(age_factor, 2), "weight": 20, "note": f"Age group: {age_group}"},
                {"name": "Chronic Disease Factor", "value": round(chronic_factor, 2), "weight": 22, "note": f"Health tags: {len(chronic_tags)}"},
                {"name": "Mobility Complexity", "value": round(mobility_complexity, 2), "weight": 24, "note": f"Walking {int(walking)}m / active days {int(active_days)}"},
                {"name": "Climate Exposure", "value": round(climate_exposure, 2), "weight": 16, "note": f"Altitude {int(altitude)}m"},
                {"name": "Medical Accessibility Modifier", "value": round(medical_accessibility_modifier, 2), "weight": 18, "note": f"Nearest hospital {hospital_km:g}km"},
            ],
        }

    def _build_heatmap(self, report: dict) -> list[dict]:
        dims = report.get("dimension_scores", {})
        sd = report.get("structured_data", {})
        entries: list[dict[str, Any]] = []
        for idx, (slug, label, dim_key, offset) in enumerate(ENTERPRISE_RISK_CATEGORIES, 1):
            base = float(dims.get(dim_key, 0))
            probability = self._clamp_int(round(base / 12 + 3 + offset), 1, 10)
            impact = self._clamp_int(round(base / 11 + 3 + (1 if report.get("triggered_kill_rules") else 0)), 1, 10)
            active_days = self._optional_number(sd.get("max_consecutive_active_days"))
            velocity = self._clamp_int(round(base / 15 + 2 + (1 if active_days >= 3 else 0)), 1, 10)
            control_effectiveness = self._clamp_int(9 - round(base / 18) - (1 if sd.get("has_emergency_procedure") is False else 0), 1, 10)
            mitigation_effectiveness = self._clamp_int(8 - round(base / 20) + min(len(report.get("fix_suggestions", [])), 2), 1, 10)
            inherent = round((probability + impact + velocity) / 3, 1)
            control_modifier = ((control_effectiveness + mitigation_effectiveness) / 2) / 10
            residual = round(max(1.0, min(10.0, inherent * (1.18 - control_modifier))), 1)
            entries.append({
                "risk_id": slug,
                "risk": label,
                "category": DIMENSION_LABELS.get(dim_key, dim_key),
                "probability": probability,
                "impact": impact,
                "velocity": velocity,
                "mitigation_effectiveness": mitigation_effectiveness,
                "control_effectiveness": control_effectiveness,
                "residual_risk": residual,
                "priority_rank": idx,
            })
        entries.sort(key=lambda item: float(item["residual_risk"]), reverse=True)
        for rank, item in enumerate(entries, 1):
            item["priority_rank"] = rank
        return entries

    def _build_kri_dashboard(self, report: dict) -> list[dict]:
        sd = report.get("structured_data", {})
        items = [
            ("Max Daily Walking", sd.get("max_daily_walking_meters"), "≤ 3000m", 3000, "m"),
            ("Consecutive Active Days", sd.get("max_consecutive_active_days"), "≤ 3 days", 3, ""),
            ("Nearest Hospital Distance", sd.get("nearest_hospital_km"), "≤ 10km", 10, "km"),
            ("Max Altitude", sd.get("max_altitude"), "≤ 2500m", 2500, "m"),
            ("Daily Site Count", sd.get("daily_avg_sites"), "≤ 3", 3, ""),
        ]
        dashboard = []
        for name, current, threshold, limit, unit in items:
            numeric = float(current) if current not in (None, "") else None
            if numeric is None:
                status = "monitor"
                display = "Not disclosed"
                rationale = "Missing source field requires manual validation before approval."
            elif numeric <= limit:
                status = "stable"
                display = f"{numeric:g}{unit}"
                rationale = "Current metric remains within preferred operating threshold."
            elif numeric <= limit * 1.35:
                status = "alert"
                display = f"{numeric:g}{unit}"
                rationale = "Metric is elevated and should be covered by compensating controls."
            else:
                status = "breach"
                display = f"{numeric:g}{unit}"
                rationale = "Metric exceeds advisory tolerance and may require itinerary redesign."
            dashboard.append({
                "name": name,
                "current": display,
                "threshold": threshold,
                "status": status,
                "rationale": rationale,
            })
        insurance_status = "stable" if sd.get("insurance_included") else "breach"
        dashboard.append({
            "name": "Insurance Coverage",
            "current": "Included" if sd.get("insurance_included") else "Undisclosed",
            "threshold": "Coverage and exclusions documented",
            "status": insurance_status,
            "rationale": "Insurance visibility directly affects claim certainty and liability allocation.",
        })
        return dashboard

    def _build_journey_map(self, report: dict, heatmap: list[dict]) -> list[dict]:
        top_risks = [item["risk"] for item in heatmap[:3]]
        emergency = self._build_emergency_response(report)
        base_score = float(report.get("overall_score", 0))
        stages = []
        for idx, stage in enumerate(JOURNEY_STAGES):
            stage_score = self._clamp_int(round(base_score / 10 + 2 + idx / 2), 1, 10)
            stages.append({
                "stage": stage,
                "risk_score": stage_score,
                "key_risks": top_risks[:2] + ([top_risks[2]] if idx in {0, 6, 7} and len(top_risks) > 2 else []),
                "mitigation_strategy": self._stage_mitigation(stage),
                "emergency_response": emergency["tiers"][min(idx // 4, len(emergency["tiers"]) - 1)]["action"],
                "insurance_exposure": self._stage_insurance_exposure(stage, report),
                "operational_recommendation": self._stage_operational_recommendation(stage),
            })
        return stages

    def _build_scenario_analysis(self, report: dict, sri: dict) -> list[dict]:
        fixes = report.get("fix_suggestions", [])
        top_fix = fixes[0]["suggestion"] if fixes else "Medication redundancy and escorted medical access controls"
        return [
            {
                "scenario": "Base Case",
                "probability": "Most likely",
                "impact": "Managed operational disruption",
                "narrative": "Current controls allow the itinerary to proceed, but service strain and complaint risk remain elevated.",
                "controls": ["Pre-departure disclosure review", "Guide briefing", "Daily health monitoring"],
                "residual_risk": f"SRI {sri['score']} / {sri['severity']}",
            },
            {
                "scenario": "Adverse Medical Event",
                "probability": "Plausible",
                "impact": "Medical interruption and evacuation coordination",
                "narrative": "A fatigue, altitude, or chronic-condition trigger could create acute care demand before nearby treatment is reached.",
                "controls": ["Medication redundancy protocol", "Medical transfer contact tree", top_fix],
                "residual_risk": "High liability unless care-access evidence is documented",
            },
            {
                "scenario": "Control Optimized",
                "probability": "Conditional",
                "impact": "Lower complaint and incident frequency",
                "narrative": "If top remediation items are executed before launch, residual exposure can move into a more controllable band.",
                "controls": ["Route redesign", "Insurance clause review", "Supervisor approval gate"],
                "residual_risk": self._level_for_score(self._projected_score(float(report.get("overall_score", 0)), fixes[:3])),
            },
        ]

    def _build_benchmarking(self, report: dict) -> dict:
        benchmark_markets = []
        for market in BENCHMARK_MARKETS:
            average = round(
                (
                    market["healthcare_accessibility"]
                    + market["mobility_readiness"]
                    + market["emergency_response_maturity"]
                    + market["aging_friendly_infrastructure"]
                    + market["insurance_sophistication"]
                )
                / 5,
                1,
            )
            benchmark_markets.append({**market, "average_readiness": average})
        return {
            "note": "Reference benchmark model for cross-market senior-travel readiness; scores are internal advisory anchors rather than live sovereign ratings.",
            "markets": benchmark_markets,
        }

    def _build_insurance_liability(self, report: dict) -> dict:
        sd = report.get("structured_data", {})
        exposures = [
            {
                "title": "Chronic Disease Disclosure Risk",
                "severity": "High" if (sd.get("health_tags") or []) else "Medium",
                "description": "Undisclosed chronic conditions can trigger claim disputes, especially when itinerary intensity exceeds declared health tolerance.",
                "underwriting_note": "Require pre-travel disclosure attestation and itinerary suitability evidence.",
            },
            {
                "title": "High Altitude / Specialized Medical Exclusion",
                "severity": "High" if float(sd.get("max_altitude") or 0) >= 2500 else "Medium",
                "description": "Altitude-related symptoms, respiratory events, or oxygen support costs are often excluded or narrowly interpreted.",
                "underwriting_note": "Review altitude clauses, emergency evacuation triggers, and rider requirements before sale.",
            },
            {
                "title": "Travel Interruption and Evacuation Exposure",
                "severity": "High" if float(sd.get("nearest_hospital_km") or 0) > 10 else "Medium",
                "description": "Medical transfer delay, tour abandonment, and companion repatriation can materially expand claim severity.",
                "underwriting_note": "Validate transport pathway, receiving facility, and non-medical companion benefits.",
            },
            {
                "title": "Policy Mismatch / Claim Rejection Scenario",
                "severity": "High" if not sd.get("insurance_included") else "Low",
                "description": "Mismatch between sold itinerary risk profile and policy wording may leave the operator with retained liability.",
                "underwriting_note": "Map itinerary risk factors to policy exclusions, waiting periods, and notification duties.",
            },
        ]
        return {
            "overview": "Insurance adequacy should be reviewed as an underwriting-fit exercise rather than a checkbox purchase.",
            "exposures": exposures,
        }

    def _build_governance_model(self, report: dict) -> dict:
        return {
            "oversight": [
                "Business owner approves commercial positioning and traveler suitability scope.",
                "Risk owner validates control evidence, residual risk ranking, and escalation triggers.",
                "Operations owner confirms guide briefings, hospital access path, and emergency contact readiness.",
            ],
            "control_principles": [
                "Rule-engine verdict remains the primary disposition signal.",
                "Missing critical source fields default to conservative interpretation until manually cleared.",
                "Residual-risk ownership must be assigned before launch whenever SRI exceeds the medium band.",
            ],
            "decision_gates": [
                "Gate 1: Structured data completeness",
                "Gate 2: Kill-rule review and remediation plan",
                "Gate 3: Insurance and emergency response confirmation",
                "Gate 4: Management approval for elevated residual exposure",
            ],
        }

    def _build_destination_intelligence(self, report: dict) -> dict:
        sd = report.get("structured_data", {})
        overseas = "Cross-border" if sd.get("is_overseas") else "Domestic"
        hospital = sd.get("nearest_hospital_km")
        return {
            "profile": f"{overseas} itinerary with {report.get('total_days', 0)} operating days and residual score {report.get('overall_score', 0)}.",
            "climate_exposure": f"Altitude ceiling {sd.get('max_altitude', 'N/A')}m; environmental volatility should be treated as an itinerary-level control variable.",
            "infrastructure_readiness": f"Nearest known hospital distance: {hospital if hospital not in (None, '') else 'Not disclosed'}km.",
            "medical_access_score": "Resilient" if hospital not in (None, "") and float(hospital) <= 10 else "Fragile",
            "notes": "Destination readiness is assessed through itinerary evidence, not external tourism marketing claims.",
        }

    def _build_medical_accessibility(self, report: dict) -> dict:
        sd = report.get("structured_data", {})
        hospital = sd.get("nearest_hospital_km")
        status = "Adequate" if hospital not in (None, "") and float(hospital) <= 10 else "Requires escalation pathway"
        return {
            "status": status,
            "analysis": "Medical accessibility is evaluated using proximity, service continuity, and whether the itinerary discloses actionable transfer pathways.",
            "key_points": [
                f"Nearest hospital distance: {hospital if hospital not in (None, '') else 'Not disclosed'}km",
                f"24h service visibility: {'Yes' if sd.get('has_24h_service') else 'No / not evidenced'}",
                f"Emergency procedure: {'Documented' if sd.get('has_emergency_procedure') else 'Gap identified'}",
            ],
        }

    def _build_transportation_exposure(self, report: dict) -> dict:
        sd = report.get("structured_data", {})
        return {
            "summary": "Transit operations are assessed for fatigue loading, continuity risk, and medical interruption complexity.",
            "key_points": [
                f"Daily walking intensity: {sd.get('max_daily_walking_meters', 'Not disclosed')}m",
                f"Consecutive active days: {sd.get('max_consecutive_active_days', 'Not disclosed')}",
                f"Earliest departure time: {sd.get('earliest_departure_time', 'Not disclosed')}",
            ],
        }

    def _build_emergency_response(self, report: dict) -> dict:
        return {
            "architecture": "Three-tier escalation from guide intervention to operator command response and external medical transfer.",
            "tiers": [
                {"tier": "Tier 1", "action": "Guide or escort stabilizes the traveler, activates on-hand medication and immediate rest protocol."},
                {"tier": "Tier 2", "action": "Operator command center validates hospital pathway, family notification, and transport coordination."},
                {"tier": "Tier 3", "action": "Escalate to emergency services, insurer, and senior management with an incident evidence log."},
            ],
        }

    def _build_strategic_recommendations(self, report: dict) -> list[dict]:
        fixes = report.get("fix_suggestions", [])
        recommendations = []
        for index, item in enumerate(fixes[:5], 1):
            recommendations.append({
                "priority": f"P{index}",
                "action": item.get("suggestion", ""),
                "rationale": "Removes a material exposure driver identified by the rule engine or residual-risk model.",
                "owner": "Product / Risk Control",
            })
        if not recommendations:
            recommendations.append({
                "priority": "P1",
                "action": "Retain current controls and schedule post-launch spot-check review.",
                "rationale": "No high-severity remediation item was generated, but governance evidence should still be preserved.",
                "owner": "Risk Control",
            })
        return recommendations

    def _build_executive_summary(self, report: dict, sri: dict, recommendations: list[dict]) -> dict:
        heatmap = self._build_heatmap(report)
        top_exposures = [item["risk"] for item in heatmap[:3]]
        recommendation = recommendations[0]["action"] if recommendations else "Maintain control evidence and monitor residual risk."
        return {
            "headline": f"SRI {sri['score']} ({sri['severity']}) with {report['risk_level']} operating disposition",
            "board_statement": "The itinerary should be treated as a risk-governed operating product rather than a standard leisure package.",
            "top_exposures": top_exposures,
            "recommendation": recommendation,
        }

    @staticmethod
    def _clamp_int(value: int, lower: int, upper: int) -> int:
        return max(lower, min(upper, value))

    @staticmethod
    def _optional_number(value, default: float = 0.0) -> float:
        if value in (None, ""):
            return default
        try:
            return float(value)
        except (TypeError, ValueError):
            return default

    @staticmethod
    def _stage_mitigation(stage: str) -> str:
        mapping = {
            "Pre-Departure": "Verify disclosures, medication continuity, insurance wording, and traveler suitability.",
            "Airport Transit": "Provide assisted mobility routing and minimize queueing / transfer stress.",
            "Flight Exposure": "Manage hydration, seat-access needs, and cabin pressure tolerance.",
            "Immigration": "Prepare documentation support and slow-lane assistance.",
            "Hotel Stay": "Validate elevator access, bathroom safety, and night-response capability.",
            "Ground Transportation": "Control transfer duration, break frequency, and boarding support.",
            "Tourism Activity": "Reduce intensity peaks, add rest windows, and maintain monitoring cadence.",
            "Medical Incident": "Activate nearest-care pathway and incident command log.",
            "Emergency Escalation": "Escalate to insurer, family, and management with documented decisions.",
            "Return Journey": "Reassess traveler stability before repatriation movement.",
        }
        return mapping[stage]

    def _stage_insurance_exposure(self, stage: str, report: dict) -> str:
        level = report.get("risk_level", "")
        if stage in {"Medical Incident", "Emergency Escalation"}:
            return "Highest exposure to evacuation, interruption, and disclosure disputes."
        if stage in {"Flight Exposure", "Ground Transportation", "Tourism Activity"}:
            return f"Claims likelihood elevated when itinerary remains in {level} band without compensating controls."
        return "Standard policy-fit review required."

    @staticmethod
    def _stage_operational_recommendation(stage: str) -> str:
        return {
            "Pre-Departure": "Hold a launch gate only after traveler-profile and control evidence checks pass.",
            "Airport Transit": "Assign an escort ratio suitable for slower movement and re-seating needs.",
            "Flight Exposure": "Avoid compressing the itinerary with same-day high-intensity activities.",
            "Immigration": "Pre-position documentation and language support.",
            "Hotel Stay": "Record after-hours escalation ownership.",
            "Ground Transportation": "Insert recovery breaks and restroom planning.",
            "Tourism Activity": "Treat long walking segments as design defects unless justified and mitigated.",
            "Medical Incident": "Preserve a timestamped evidence trail.",
            "Emergency Escalation": "Ensure management approval for any major deviation or evacuation decision.",
            "Return Journey": "Close the loop with post-incident review and claims documentation.",
        }[stage]

    def _render_markdown(self, report: dict) -> str:
        """生成 Markdown 格式报告."""
        level = report["risk_level"]
        score = report["overall_score"]
        dims = report.get("dimension_scores", {})
        kills = report.get("triggered_kill_rules", [])
        fixes = report.get("fix_suggestions", [])
        summary = report.get("summary_text", "")
        sri = report.get("sri", {})
        executive_summary = report.get("executive_summary", {})
        kri_dashboard = report.get("kri_dashboard", [])
        scenarios = report.get("scenario_analysis", [])
        recommendations = report.get("strategic_recommendations", [])
        methodology = report.get("methodology", {})
        heatmap = report.get("risk_heatmap", [])

        lines = [
            f"# {report.get('report_title', 'SILVERSHIELD™ Senior Travel Risk Intelligence System')}",
            "",
            f"**Framework**: {report.get('framework_name', '')}  ",
            f"**Itinerary**: {report['trip_name']}  ",
            f"**Duration**: {report['total_days']} days  ",
            f"**Disposition**: **{level}**  ",
            f"**Overall Score**: {score}/100  ",
            f"**SRI**: {sri.get('score', 'N/A')} / {sri.get('severity', 'N/A')}  ",
            "",
            "---",
            "",
            "## Executive Summary",
            "",
            f"- {executive_summary.get('headline', '')}",
            f"- {executive_summary.get('board_statement', '')}",
            f"- Top exposures: {', '.join(executive_summary.get('top_exposures', []))}",
            f"- Primary recommendation: {executive_summary.get('recommendation', '')}",
            "",
            "## Methodology",
            "",
        ]

        for item in methodology.get("frameworks", []):
            lines.append(f"- {item}")
        lines.extend(["", "## Five-Dimension Scores", ""])
        for dim, label in DIMENSION_LABELS.items():
            val = int(dims.get(dim, 0))
            bar = "█" * (val // 5) + "░" * (20 - val // 5)
            lines.append(f"- **{label}**: {val}/100 `{bar}`")

        lines.append("")

        if kri_dashboard:
            lines.extend(["## KRI Dashboard", ""])
            for item in kri_dashboard:
                lines.append(
                    f"- **{item.get('name', '')}**: {item.get('current', '')} | threshold {item.get('threshold', '')} | {item.get('status', '')}"
                )
            lines.append("")

        if kills:
            lines.append("---")
            lines.append("")
            lines.append("## Gate-Critical Kill Rules")
            lines.append("")
            for k in kills:
                lines.append(f"- **{k.get('rule_id', '')}**: {k.get('reason', '')}")
            lines.append("")

        if heatmap:
            lines.extend(["## Residual Risk Priority", ""])
            for item in heatmap[:5]:
                lines.append(
                    f"- **#{item.get('priority_rank')} {item.get('risk')}**: residual {item.get('residual_risk')}/10 | P {item.get('probability')} | I {item.get('impact')} | V {item.get('velocity')}"
                )
            lines.append("")

        if scenarios:
            lines.extend(["## Scenario Analysis", ""])
            for item in scenarios:
                lines.append(f"- **{item.get('scenario', '')}**: {item.get('narrative', '')}")
            lines.append("")

        if fixes:
            lines.append("---")
            lines.append("")
            lines.append("## Remediation Actions")
            lines.append("")
            for i, f in enumerate(fixes, 1):
                reduction = f.get("expected_score_reduction", 0)
                lines.append(f"{i}. {f.get('suggestion', '')}（预期降 {reduction} 分）")
            lines.append("")

        if recommendations:
            lines.extend(["## Strategic Recommendations", ""])
            for item in recommendations:
                lines.append(f"- **{item.get('priority')}** {item.get('action')} | owner: {item.get('owner')}")
            lines.append("")

        if summary:
            lines.append("---")
            lines.append("")
            lines.append("## Advisory Narrative")
            lines.append("")
            lines.append(summary)
            lines.append("")

        lines.extend([
            "---",
            "",
            "*Decision-support only. Regenerate after itinerary, traveler, or destination assumptions change.*",
        ])

        return "\n".join(lines)

    def _render_html(self, report):
        level = report["risk_level"]
        score = report["overall_score"]
        dims = report.get("dimension_scores", {})
        kills = report.get("triggered_kill_rules", [])
        summary = report.get("summary_text", "")
        sri = report.get("sri", {})
        executive_summary = report.get("executive_summary", {})
        heatmap = report.get("risk_heatmap", [])
        kri_dashboard = report.get("kri_dashboard", [])
        scenarios = report.get("scenario_analysis", [])
        recommendations = report.get("strategic_recommendations", [])
        benchmarks = report.get("benchmarking", {}).get("markets", [])
        journey_map = report.get("journey_risk_map", [])
        insurance_exposures = report.get("insurance_liability", {}).get("exposures", [])
        legal_disclaimer = report.get("legal_disclaimer", [])

        dim_cards = "".join(
            (
                f'<div class="metric-card"><span>{_h(label)}</span><strong>{int(dims.get(dim, 0))}/100</strong></div>'
            )
            for dim, label in DIMENSION_LABELS.items()
        )
        heatmap_rows = "".join(
            (
                f"<tr><td>{_h(item['risk'])}</td><td>{item['probability']}</td><td>{item['impact']}</td>"
                f"<td>{item['velocity']}</td><td>{item['control_effectiveness']}</td><td>{item['residual_risk']}</td></tr>"
            )
            for item in heatmap[:8]
        )
        kri_cards = "".join(
            (
                f'<div class="kri-card status-{_h(item["status"])}"><span>{_h(item["name"])}</span>'
                f'<strong>{_h(item["current"])}</strong><small>{_h(item["threshold"])}</small></div>'
            )
            for item in kri_dashboard
        )
        scenario_cards = "".join(
            (
                f'<article class="panel"><h3>{_h(item["scenario"])}</h3><p>{_h(item["narrative"])}</p>'
                f'<p><strong>Residual:</strong> {_h(item["residual_risk"])}</p></article>'
            )
            for item in scenarios
        )
        benchmark_rows = "".join(
            (
                f"<tr><td>{_h(item['market'])}</td><td>{item['healthcare_accessibility']}</td>"
                f"<td>{item['mobility_readiness']}</td><td>{item['emergency_response_maturity']}</td>"
                f"<td>{item['insurance_sophistication']}</td></tr>"
            )
            for item in benchmarks
        )
        journey_cards = "".join(
            (
                f'<article class="journey-card"><span class="eyebrow">{_h(item["stage"])}</span>'
                f'<strong>{item["risk_score"]}/10</strong><p>{_h(item["mitigation_strategy"])}</p></article>'
            )
            for item in journey_map
        )
        recommendation_list = "".join(
            f"<li><strong>{_h(item['priority'])}</strong> {_h(item['action'])}</li>"
            for item in recommendations
        )
        insurance_cards = "".join(
            (
                f'<article class="panel"><h3>{_h(item["title"])}</h3><p>{_h(item["description"])}</p>'
                f'<p><strong>Underwriting note:</strong> {_h(item["underwriting_note"])}</p></article>'
            )
            for item in insurance_exposures
        )
        kill_html = ""
        if kills:
            kill_html = (
                '<section class="panel warning"><h2>Gate-Critical Kill Rules</h2><ul>'
                + "".join(f"<li><strong>{_h(k['rule_id'])}</strong>: {_h(k.get('reason',''))}</li>" for k in kills)
                + "</ul></section>"
            )
        disclaimer_html = "".join(f"<li>{_h(item)}</li>" for item in legal_disclaimer)

        return (
            f'<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="utf-8">'
            f'<title>{_h(report.get("report_title", "SILVERSHIELD™"))} - {_h(report["trip_name"])}</title>'
            f'<style>'
            f'body{{margin:0;background:#07111f;color:#e2e8f0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}}'
            f'.wrap{{max-width:1180px;margin:0 auto;padding:48px 24px 64px;}}'
            f'.hero{{padding:32px;border:1px solid #1e293b;border-radius:28px;background:linear-gradient(135deg,#0f172a,#111827 55%,#172554);}}'
            f'.eyebrow{{display:block;color:#93c5fd;font-size:12px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:10px;}}'
            f'h1,h2,h3,p,ul{{margin:0;}}h1{{font-size:40px;line-height:1.05;margin-bottom:12px;}}h2{{font-size:20px;margin-bottom:16px;}}h3{{font-size:16px;margin-bottom:10px;}}'
            f'.subtle{{color:#94a3b8;}}.grid{{display:grid;gap:18px;}}.grid-4{{grid-template-columns:repeat(4,minmax(0,1fr));}}.grid-3{{grid-template-columns:repeat(3,minmax(0,1fr));}}'
            f'.metric-card,.panel,.kri-card,.journey-card{{border:1px solid #1e293b;border-radius:20px;background:#0f172a;padding:18px;}}'
            f'.metric-card strong,.kri-card strong,.journey-card strong{{display:block;font-size:26px;margin-top:10px;color:#f8fafc;}}'
            f'.section{{margin-top:24px;}}table{{width:100%;border-collapse:collapse;font-size:14px;}}th,td{{padding:10px 12px;border-bottom:1px solid #1e293b;text-align:left;}}th{{color:#93c5fd;font-weight:600;}}'
            f'.status-stable strong{{color:#22c55e;}}.status-alert strong{{color:#f59e0b;}}.status-breach strong{{color:#ef4444;}}.status-monitor strong{{color:#cbd5e1;}}'
            f'.warning{{border-color:#7f1d1d;background:#1f1116;}}ul{{padding-left:18px;}}li{{margin-bottom:8px;}}'
            f'@media (max-width:900px){{.grid-4,.grid-3{{grid-template-columns:1fr;}}h1{{font-size:30px;}}}}'
            f'</style></head>\n<body><div class="wrap">'
            f'<section class="hero"><span class="eyebrow">{_h(report.get("framework_name", ""))}</span>'
            f'<h1>{_h(report.get("report_title", ""))}</h1><p class="subtle">{_h(report["trip_name"])} · {report["total_days"]} days · Generated {_h(report.get("generated_at", ""))}</p>'
            f'<div class="grid grid-4 section"><div class="metric-card"><span>Disposition</span><strong>{_h(level)}</strong></div>'
            f'<div class="metric-card"><span>Overall Score</span><strong>{score}/100</strong></div>'
            f'<div class="metric-card"><span>SRI</span><strong>{sri.get("score", "N/A")}</strong></div>'
            f'<div class="metric-card"><span>Percentile</span><strong>{sri.get("percentile", "N/A")}%</strong></div></div></section>'
            f'<section class="panel section"><h2>Executive Summary</h2><p>{_h(executive_summary.get("headline", ""))}</p><p class="subtle" style="margin-top:10px">{_h(executive_summary.get("board_statement", ""))}</p></section>'
            f'<section class="section"><h2>Five-Dimension Dashboard</h2><div class="grid grid-4">{dim_cards}</div></section>'
            f'<section class="section"><h2>KRI Monitoring Panel</h2><div class="grid grid-3">{kri_cards}</div></section>'
            f'{kill_html}'
            f'<section class="panel section"><h2>Residual Risk Heatmap</h2><table><thead><tr><th>Risk</th><th>P</th><th>I</th><th>V</th><th>Control</th><th>Residual</th></tr></thead><tbody>{heatmap_rows}</tbody></table></section>'
            f'<section class="section"><h2>Scenario Analysis</h2><div class="grid grid-3">{scenario_cards}</div></section>'
            f'<section class="section"><h2>Journey Risk Lifecycle</h2><div class="grid grid-3">{journey_cards}</div></section>'
            f'<section class="panel section"><h2>Benchmarking</h2><table><thead><tr><th>Market</th><th>Healthcare</th><th>Mobility</th><th>Emergency</th><th>Insurance</th></tr></thead><tbody>{benchmark_rows}</tbody></table></section>'
            f'<section class="section"><h2>Insurance & Liability</h2><div class="grid grid-3">{insurance_cards}</div></section>'
            f'<section class="panel section"><h2>Strategic Recommendations</h2><ul>{recommendation_list}</ul></section>'
            f'<section class="panel section"><h2>Advisory Narrative</h2><p>{_h(summary)}</p></section>'
            f'<section class="panel section"><h2>Legal Disclaimer</h2><ul>{disclaimer_html}</ul></section>'
            f'</div></body></html>'
        )

    def _render_pdf(self, report: dict) -> bytes:
        """生成高价值交付版 PDF 字节流."""
        from PIL import Image, ImageDraw

        page_w, page_h = 1240, 1754
        margin = 84
        content_w = page_w - margin * 2
        pages: list[Image.Image] = []

        cover_font = self._pdf_font(54, bold=True)
        title_font = self._pdf_font(38, bold=True)
        h2_font = self._pdf_font(30, bold=True)
        body_font = self._pdf_font(22)
        strong_font = self._pdf_font(26, bold=True)
        small_font = self._pdf_font(18)
        tiny_font = self._pdf_font(16)

        def new_page(title: str = "", subtitle: str = "") -> tuple[Image.Image, ImageDraw.ImageDraw, int]:
            img = Image.new("RGB", (page_w, page_h), "#f7f3ea")
            draw = ImageDraw.Draw(img)
            draw.rectangle((0, 0, page_w, 150), fill="#283618")
            if title:
                draw.text((margin, 42), title, font=title_font, fill="#fffaf0")
            if subtitle:
                draw.text((margin, 98), subtitle, font=small_font, fill="#e9edc9")
            draw.line((margin, page_h - 96, page_w - margin, page_h - 96), fill="#d6d3c3", width=2)
            draw.text((margin, page_h - 72), "仅提供参考", font=small_font, fill="#6b7280")
            return img, draw, 190

        img, draw, y = new_page()
        pages.append(img)

        def add_page(title: str, subtitle: str = "") -> None:
            nonlocal img, draw, y
            img, draw, y = new_page(title, subtitle)
            pages.append(img)

        def text_lines(text: str, font, max_width: int) -> list[str]:
            return self._wrap_pdf_text(draw, str(text), font, max_width)

        def paragraph(text: str, x: int, y_pos: int, font, fill: str, max_width: int, gap: int = 8) -> int:
            for line in text_lines(text, font, max_width):
                draw.text((x, y_pos), line, font=font, fill=fill)
                y_pos += font.size + gap
            return y_pos

        def section_title(text: str, color: str = "#283618") -> None:
            nonlocal y
            draw.text((margin, y), text, font=h2_font, fill=color)
            y += 54

        def card(x: int, y_pos: int, w: int, h: int, fill: str = "#fffaf0", outline: str = "#ded2b8") -> None:
            draw.rounded_rectangle((x, y_pos, x + w, y_pos + h), radius=18, fill=fill, outline=outline, width=2)

        def metric_card(x: int, y_pos: int, w: int, label: str, value: str, fill: str, value_color: str) -> None:
            card(x, y_pos, w, 132, fill=fill, outline="#d6d3c3")
            draw.text((x + 24, y_pos + 22), label, font=small_font, fill="#6b7280")
            draw.text((x + 24, y_pos + 58), value, font=title_font, fill=value_color)

        def bullet(text: str, x: int, y_pos: int, max_width: int, fill: str = "#283618") -> int:
            draw.text((x, y_pos), "•", font=strong_font, fill="#606c38")
            return paragraph(text, x + 30, y_pos, body_font, fill, max_width - 30, gap=7) + 8

        def checklist(items: list[tuple[str, str]], x: int, y_pos: int, w: int) -> int:
            for label, status in items:
                fill = "#eef7ed" if status == "通过" else "#fff7ed"
                border = "#b7d5ad" if status == "通过" else "#fed7aa"
                card(x, y_pos, w, 58, fill=fill, outline=border)
                draw.text((x + 20, y_pos + 15), label, font=body_font, fill="#283618")
                draw.text((x + w - 110, y_pos + 15), status, font=body_font, fill="#606c38" if status == "通过" else "#b45309")
                y_pos += 70
            return y_pos

        level = str(report["risk_level"])
        level_color = {
            "可售": "#2d6a4f",
            "风险可控": "#b7791f",
            "高风险": "#c2410c",
            "不可售": "#b91c1c",
        }.get(level, "#374151")
        score = float(report["overall_score"])
        dims = report.get("dimension_scores", {})
        fixes = report.get("fix_suggestions", [])
        top_fixes = fixes[:3]
        sri = report.get("sri", {})
        sri_profile = report.get("sri_profile", {})
        kri_dashboard = report.get("kri_dashboard", [])
        projected_score = self._projected_score(score, top_fixes)
        projected_level = self._level_for_score(projected_score)
        sale_decision = "建议整改后上架" if level in {"风险可控", "高风险"} else ("不可售" if level == "不可售" else "可上架")
        sd = report.get("structured_data", {})

        # Page 1: boss summary.
        draw.rectangle((0, 0, page_w, 330), fill="#283618")
        draw.text((margin, 72), "SILVERSHIELD™ 风险情报报告", font=cover_font, fill="#fffaf0")
        draw.text((margin, 146), str(report["trip_name"]), font=strong_font, fill="#e9edc9")
        draw.text((margin, 196), f"{report['total_days']} 天 · 银发客群 · SRI {sri.get('score', 'N/A')}", font=body_font, fill="#d6d3c3")
        y = 386
        metric_w = (content_w - 36) // 3
        metric_card(margin, y, metric_w, "运营结论", sale_decision, "#fffaf0", level_color)
        metric_card(margin + metric_w + 18, y, metric_w, "当前等级", level, "#fffaf0", level_color)
        metric_card(margin + (metric_w + 18) * 2, y, metric_w, "SRI 严重度", str(sri.get("severity", "N/A")), "#fffaf0", "#2d6a4f")
        y += 178
        section_title("Top 3 Remediation Priorities")
        for item in top_fixes:
            y = bullet(item.get("suggestion", ""), margin, y, content_w)
        y += 18
        card(margin, y, content_w, 150, fill="#fefce8", outline="#d9c99a")
        paragraph(
            f"当前总分 {score:.2f}/100；按前三项整改预计降至 {projected_score:.2f}/100，"
            f"等级从“{level}”变为“{projected_level}”。",
            margin + 26,
            y + 28,
            strong_font,
            "#3f3f2f",
            content_w - 52,
            gap=8,
        )
        draw.text((margin, page_h - 72), "仅提供参考", font=small_font, fill="#6b7280")

        # Page 2: SRI heatmap and management posture.
        add_page("SRI 热力矩阵与管理动作", "把单条线路风险翻译成机构可执行的治理语言")
        portfolio = sri_profile.get("portfolio", {})
        metric_card(margin, y, metric_w, "峰值日期", str(portfolio.get("peak_day", "D1")), "#fffaf0", "#283618")
        metric_card(margin + metric_w + 18, y, metric_w, "高风险天数", str(portfolio.get("high_risk_day_count", 0)), "#fffaf0", "#c2410c")
        metric_card(margin + (metric_w + 18) * 2, y, metric_w, "保障缺口", str(portfolio.get("coverage_gap_count", 0)), "#fffaf0", "#b7791f")
        y += 176
        section_title("按天热力矩阵")
        rows = sri_profile.get("heatmap", {}).get("rows", [])[:4]
        if rows:
            column_titles = ["日期", "体力", "医疗", "尊严", "责任", "体验"]
            column_widths = [120, 150, 150, 150, 150, 150]
            x = margin
            for idx, title in enumerate(column_titles):
                card(x, y, column_widths[idx], 56, fill="#283618", outline="#283618")
                draw.text((x + 14, y + 16), title, font=small_font, fill="#fffaf0")
                x += column_widths[idx] + 8
            y += 70
            band_fill = {"stable": "#dcfce7", "guarded": "#fef3c7", "elevated": "#fed7aa", "critical": "#fecaca"}
            for row in rows:
                x = margin
                card(x, y, column_widths[0], 72, fill="#f8fafc", outline="#d6d3c3")
                draw.text((x + 14, y + 10), str(row.get("label", "")), font=strong_font, fill="#283618")
                draw.text((x + 14, y + 42), str(row.get("title", ""))[:10], font=tiny_font, fill="#6b7280")
                x += column_widths[0] + 8
                for cell in row.get("cells", [])[:5]:
                    fill = band_fill.get(cell.get("band", "stable"), "#e5e7eb")
                    card(x, y, 150, 72, fill=fill, outline="#d6d3c3")
                    draw.text((x + 14, y + 10), f"{cell.get('label', '')} {cell.get('value', 0)}", font=body_font, fill="#283618")
                    driver = ((cell.get("drivers") or ["延续整体风险画像"])[0])[:16]
                    draw.text((x + 14, y + 42), driver, font=tiny_font, fill="#6b7280")
                    x += 158
                y += 84
        else:
            paragraph("当前缺少逐日行程明细，热力矩阵暂按整段行程汇总。", margin, y, body_font, "#6b7280", content_w)
            y += 48
        section_title("管理动作")
        for line in sri_profile.get("narrative", [])[:3]:
            y = bullet(line, margin, y, content_w)
        for item in kri_dashboard[:3]:
            y = bullet(
                f"{item.get('name', '')}: {item.get('current', '')}，目标 {item.get('threshold', '')}。{item.get('rationale', '')}",
                margin,
                y,
                content_w,
            )

        # Page 3: evidence chain.
        add_page("风险证据链", "把关键暴露映射到可复核的行程字段与控制缺口")
        evidence = self._build_evidence_chain(report)
        for idx, item in enumerate(evidence, 1):
            lines = text_lines(item, body_font, content_w - 76)
            h = max(92, 38 + len(lines) * 34)
            card(margin, y, content_w, h, fill="#fffaf0", outline="#ded2b8")
            draw.ellipse((margin + 22, y + 22, margin + 56, y + 56), fill="#606c38")
            draw.text((margin + 32, y + 26), str(idx), font=tiny_font, fill="#fffaf0")
            paragraph(item, margin + 76, y + 22, body_font, "#283618", content_w - 100, gap=8)
            y += h + 18

        # Page 3: before/after.
        add_page("情景与整改对比", "把问题清单转成可执行的治理动作")
        section_title("分数与等级变化")
        metric_card(margin, y, metric_w, "当前分数", f"{score:.2f}", "#fffaf0", level_color)
        metric_card(margin + metric_w + 18, y, metric_w, "预计分数", f"{projected_score:.2f}", "#eef7ed", "#2d6a4f")
        metric_card(margin + (metric_w + 18) * 2, y, metric_w, "预计等级", projected_level, "#eef7ed", "#2d6a4f")
        y += 180
        section_title("执行路径")
        for item in top_fixes:
            reduction = item.get("expected_score_reduction", 0)
            y = bullet(f"{item.get('suggestion', '')}（预计降低 {reduction} 分）", margin, y, content_w)
        card(margin, y + 20, content_w, 116, fill="#fefce8", outline="#d9c99a")
        paragraph("复测建议：整改完成后重新上传行程文本，生成复测报告，保留两次报告作为上架审批附件。", margin + 24, y + 46, body_font, "#3f3f2f", content_w - 48)

        # Page 4: benchmark.
        add_page("基准参照", "用跨市场适老运营阈值解释控制缺口")
        benchmark_items = self._benchmark_items(report)
        for title, current, target, status in benchmark_items:
            h = 112
            card(margin, y, content_w, h, fill="#fffaf0", outline="#ded2b8")
            draw.text((margin + 24, y + 20), title, font=strong_font, fill="#283618")
            draw.text((margin + 24, y + 62), f"当前：{current}", font=body_font, fill="#6b7280")
            draw.text((margin + 440, y + 62), f"建议：{target}", font=body_font, fill="#606c38")
            draw.text((page_w - margin - 130, y + 42), status, font=strong_font, fill="#b7791f" if status != "通过" else "#2d6a4f")
            y += h + 20

        # Page 5: governance asset.
        add_page("治理与沟通双用途", "内部风控版 + 对外安心说明版")
        card(margin, y, content_w, 360, fill="#fffaf0")
        draw.text((margin + 28, y + 28), "内部风控版", font=h2_font, fill="#283618")
        internal_lines = [
            "用于产品经理、计调、风控负责人判断是否上架。",
            "保留风险证据、规则命中、整改优先级和复测记录。",
            "适合作为线路审批、复盘、供应商沟通附件。",
        ]
        yy = y + 92
        for line in internal_lines:
            yy = bullet(line, margin + 28, yy, content_w - 56)
        y += 404
        card(margin, y, content_w, 360, fill="#eef7ed", outline="#b7d5ad")
        draw.text((margin + 28, y + 28), "对外安心说明版", font=h2_font, fill="#2d6a4f")
        public_lines = [
            "用于门店顾问、渠道伙伴向客户解释行程适老设计。",
            "隐藏内部评分细节，保留医疗、休息、保险、应急亮点。",
            "可作为销售素材，提高客户对线路安全感的信任。",
        ]
        yy = y + 92
        for line in public_lines:
            yy = bullet(line, margin + 28, yy, content_w - 56)

        # Page 6: approval checklist.
        add_page("审批清单", "产品经理与风控负责人可直接据此完成关口复核")
        checklist_items = self._approval_checklist(sd)
        y = checklist(checklist_items, margin, y, content_w)
        card(margin, y + 10, content_w, 120, fill="#fefce8", outline="#d9c99a")
        paragraph("审批结论建议：未通过项整改完成后再上架；通过项作为销售安心说明素材沉淀。", margin + 24, y + 38, body_font, "#3f3f2f", content_w - 48)

        # Page 7: business impact and expert signal.
        add_page("经营影响与背书", "把技术结论转成管理层可执行的经营语言")
        section_title("经济损失提示")
        impact_items = self._business_impact_items(report)
        for item in impact_items:
            y = bullet(item, margin, y, content_w)
        y += 24
        section_title("专家背书感")
        proof_items = [
            "规则库版本：V2（Kill Rules + 五维评分 + 风险叠加 + 修复建议）",
            "适用对象：旅行社产品经理、计调、银发旅游平台、风控复核人员",
            "复核签名：产品经理 ________  风控负责人 ________  日期 ________",
            f"报告验真码：{self._verify_code(report)}",
        ]
        for item in proof_items:
            y = bullet(item, margin, y, content_w)

        # Page 8: appendix.
        add_page("附录：方法论与行程摘要", "保留可追溯材料，方便复核")
        section_title("五维评分明细")
        for dim, label in DIMENSION_LABELS.items():
            val = int(dims.get(dim, 0))
            draw.text((margin, y), label, font=body_font, fill="#283618")
            draw.rounded_rectangle((margin + 190, y + 7, margin + 850, y + 25), radius=9, fill="#e4dcc8")
            draw.rounded_rectangle((margin + 190, y + 7, margin + 190 + int(660 * min(val, 100) / 100), y + 25), radius=9, fill="#b7791f" if val >= 20 else "#2d6a4f")
            draw.text((margin + 884, y), f"{val}/100", font=body_font, fill="#283618")
            y += 54
        y += 24
        section_title("行程原文摘要字段")
        summary_fields = [
            f"行程天数：{report['total_days']} 天",
            f"单日最大步行：{sd.get('max_daily_walking_meters', '未标注')}m",
            f"连续活动天数：{sd.get('max_consecutive_active_days', '未标注')} 天",
            f"最近医院距离：{sd.get('nearest_hospital_km', '未标注')}km",
            f"是否含保险：{'是' if sd.get('insurance_included') else '否/未标注'}",
        ]
        for item in summary_fields:
            y = bullet(item, margin, y, content_w)

        output = BytesIO()
        pages[0].save(
            output,
            format="PDF",
            save_all=True,
            append_images=pages[1:],
            resolution=150.0,
        )
        return output.getvalue()

    @staticmethod
    def _projected_score(score: float, fixes: list[dict]) -> float:
        reduction = sum(float(item.get("expected_score_reduction", 0) or 0) for item in fixes)
        return max(round(score - reduction, 2), 0)

    @staticmethod
    def _level_for_score(score: float) -> str:
        if score <= 20:
            return "可售"
        if score <= 45:
            return "风险可控"
        if score <= 70:
            return "高风险"
        return "不可售"

    def _build_evidence_chain(self, report: dict) -> list[str]:
        sd = report.get("structured_data", {})
        evidence: list[str] = []
        walking = sd.get("max_daily_walking_meters")
        if walking:
            evidence.append(f"行程标注单日最大步行 {walking}m；银发线路建议控制在 3000m 以内。")
        hospital = sd.get("nearest_hospital_km")
        if hospital:
            evidence.append(f"最近医院距离约 {hospital}km；银发线路建议关键景区医疗可达距离不超过 10km。")
        active_days = sd.get("max_consecutive_active_days")
        if active_days:
            evidence.append(f"最长连续活动 {active_days} 天；建议连续活动不超过 3 天并穿插休整。")
        if sd.get("has_24h_service") is False:
            evidence.append("行程未体现 24 小时服务机制；夜间突发情况响应责任不够清晰。")
        if sd.get("has_senior_meal_option") is False:
            evidence.append("餐食未体现适老选项；可能影响慢病、控糖、低盐等客群体验。")
        if sd.get("insurance_included") is not True:
            evidence.append("保险配置未明确纳入行程说明；责任边界和客诉解释成本会上升。")

        for item in report.get("triggered_kill_rules", []):
            evidence.append(f"触发一票否决 {item.get('rule_id', '')}：{item.get('reason', '')}")
        for item in report.get("stacking_risks", []):
            evidence.append(f"风险叠加：{item.get('description', '')}（+{item.get('bonus_score', 0)}分）")
        return evidence[:8] or ["本次报告未发现明确高危证据，但仍建议保留医疗、应急和强度披露材料。"]

    @staticmethod
    def _benchmark_items(report: dict) -> list[tuple[str, str, str, str]]:
        sd = report.get("structured_data", {})

        def status(ok: bool) -> str:
            return "通过" if ok else "需优化"

        walking = sd.get("max_daily_walking_meters")
        active = sd.get("max_consecutive_active_days")
        hospital = sd.get("nearest_hospital_km")
        sites = sd.get("daily_avg_sites")
        departure = sd.get("earliest_departure_time")
        return [
            ("单日步行强度", f"{walking or '未标注'}m", "≤3000m", status(bool(walking and walking <= 3000))),
            ("连续活动天数", f"{active or '未标注'}天", "≤3天", status(bool(active and active <= 3))),
            ("最近医院距离", f"{hospital or '未标注'}km", "≤10km", status(bool(hospital and hospital <= 10))),
            ("日均景点数量", f"{sites or '未标注'}个", "≤3个", status(bool(sites and sites <= 3))),
            ("最早出发时间", str(departure or "未标注"), "08:00后", status(bool(departure and str(departure) >= "08:00"))),
        ]

    @staticmethod
    def _approval_checklist(sd: dict) -> list[tuple[str, str]]:
        return [
            ("医疗：医院距离、转运路径、随团急救准备已明确", "通过" if sd.get("medical_access_guaranteed") else "待补充"),
            ("保险：旅游保险已纳入行程并覆盖关键风险", "通过" if sd.get("insurance_included") else "待补充"),
            ("应急：突发疾病、摔倒、走失等流程已写明", "通过" if sd.get("has_emergency_procedure") else "待补充"),
            ("餐饮：适老餐食或慢病餐食选择已体现", "通过" if sd.get("has_senior_meal_option") else "待补充"),
            ("购物：不存在强制购物或强制消费措辞", "通过" if not sd.get("has_forced_shopping") else "待整改"),
            ("自由活动：休息日、自由活动或替代方案清晰", "通过" if sd.get("has_rest_day") else "待补充"),
        ]

    def _business_impact_items(self, report: dict) -> list[str]:
        sd = report.get("structured_data", {})
        items = []
        if self._optional_number(sd.get("max_daily_walking_meters")) > 3000:
            items.append("若未披露步行强度，容易引发到团后体力不适、退团、差评和门店解释成本。")
        if self._optional_number(sd.get("nearest_hospital_km")) > 10:
            items.append("若医疗可达性说明不足，突发慢病或摔倒时会增加转运协调和责任争议。")
        if sd.get("has_24h_service") is False:
            items.append("若夜间响应机制不清晰，客户家属更容易将突发问题归因于组织方服务缺位。")
        if sd.get("has_senior_meal_option") is False:
            items.append("适老餐食缺失会降低银发客群满意度，并影响复购和转介绍。")
        return items or ["当前风险以可控项为主，建议将医疗、应急、保险和强度披露作为销售安心素材。"]

    @staticmethod
    def _verify_code(report: dict) -> str:
        raw = f"{report.get('itinerary_id','')}-{report.get('trip_name','')}-{report.get('overall_score','')}"
        return f"STR-{abs(hash(raw)) % 1000000:06d}"

    def _pdf_font(self, size: int, bold: bool = False):
        from PIL import ImageFont

        candidates = self._pdf_font_candidates(bold)
        for candidate in candidates:
            if candidate and Path(candidate).exists():
                return ImageFont.truetype(candidate, size=size)
        return ImageFont.load_default()

    @staticmethod
    def _pdf_font_candidates(bold: bool = False) -> list[str]:
        return [
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc" if bold else "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc" if bold else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc",
            "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc" if bold else "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/truetype/arphic/ukai.ttc",
            "/usr/share/fonts/truetype/arphic/uming.ttc",
            "C:/Windows/Fonts/Noto Sans SC Bold (TrueType).otf" if bold else "C:/Windows/Fonts/Noto Sans SC (TrueType).otf",
            "C:/Windows/Fonts/msyhbd.ttc" if bold else "C:/Windows/Fonts/msyh.ttc",
            "C:/Windows/Fonts/simhei.ttf",
            "C:/Windows/Fonts/simsun.ttc",
        ]

    @staticmethod
    def _wrap_pdf_text(draw, text: str, font, max_width: int) -> list[str]:
        lines: list[str] = []
        for raw_line in str(text).splitlines() or [""]:
            current = ""
            for char in raw_line:
                candidate = current + char
                if current and draw.textlength(candidate, font=font) > max_width:
                    lines.append(current)
                    current = char
                else:
                    current = candidate
            lines.append(current)
        return lines

    def _render_pdf_lines(self, report: dict) -> list[str]:
        dims = report.get("dimension_scores", {})
        kills = report.get("triggered_kill_rules", [])
        stacks = report.get("stacking_risks", [])
        fixes = report.get("fix_suggestions", [])
        warnings = report.get("worst_case_warnings", [])
        unsellable = report.get("unsellable_segments", [])

        lines = [
            "银发行程风险评估报告",
            "",
            f"行程名称: {report['trip_name']}",
            f"总天数: {report['total_days']} 天",
            f"风险等级: {report['risk_level']}",
            f"总分: {report['overall_score']}/100",
            "",
            "五维评分",
        ]
        for dim, label in DIMENSION_LABELS.items():
            lines.append(f"- {label}: {int(dims.get(dim, 0))}/100")

        if kills:
            lines.extend(["", "一票否决规则"])
            for item in kills:
                lines.append(f"- {item.get('rule_id', '')}: {item.get('reason', '')}")

        if stacks:
            lines.extend(["", "风险叠加"])
            for item in stacks:
                desc = item.get("description", "")
                bonus = item.get("bonus_score", 0)
                lines.append(f"- {desc} (+{bonus}分)")

        if warnings:
            lines.extend(["", "最坏情况提醒"])
            for item in warnings:
                day = item.get("day", "")
                desc = item.get("description", "")
                severity = item.get("severity", "")
                lines.append(f"- 第{day}天: {desc} ({severity})")

        if unsellable:
            lines.extend(["", "不可售片段"])
            for item in unsellable:
                lines.append(f"- {item.get('description', item)}")

        if fixes:
            lines.extend(["", "改进建议"])
            for index, item in enumerate(fixes, 1):
                reduction = item.get("expected_score_reduction", 0)
                lines.append(f"{index}. {item.get('suggestion', '')} (预期降 {reduction} 分)")

        summary = report.get("summary_text", "")
        if summary:
            lines.extend(["", "风险摘要", summary])

        lines.extend(["", "银发行程风险裁判系统 - AI 辅助评估, 仅供参考"])
        return lines

    def _build_simple_cjk_pdf(self, lines: list[str]) -> bytes:
        width = 595
        height = 842
        margin_x = 54
        start_y = 790
        line_height = 18
        max_chars = 34
        content_streams: list[bytes] = []
        current: list[str] = []

        def wrapped(text: str) -> list[str]:
            if len(text) <= max_chars:
                return [text]
            return [text[i:i + max_chars] for i in range(0, len(text), max_chars)]

        for line in lines:
            for part in wrapped(line):
                if len(current) >= 40:
                    content_streams.append(self._pdf_page_stream(current, margin_x, start_y, line_height))
                    current = []
                current.append(part)
        if current:
            content_streams.append(self._pdf_page_stream(current, margin_x, start_y, line_height))

        page_count = len(content_streams)
        font_object_id = 3 + page_count * 2
        descendant_font_id = font_object_id + 1
        objects: list[bytes] = [
            b"<< /Type /Catalog /Pages 2 0 R >>",
        ]

        kids = " ".join(f"{3 + idx * 2} 0 R" for idx in range(page_count))
        objects.append(f"<< /Type /Pages /Kids [{kids}] /Count {page_count} >>".encode("ascii"))

        for idx, stream in enumerate(content_streams):
            page_id = 3 + idx * 2
            stream_id = page_id + 1
            page = (
                f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {width} {height}] "
                f"/Resources << /Font << /F1 {font_object_id} 0 R >> >> "
                f"/Contents {stream_id} 0 R >>"
            )
            objects.append(page.encode("ascii"))
            objects.append(
                b"<< /Length " + str(len(stream)).encode("ascii") + b" >>\nstream\n"
                + stream + b"\nendstream"
            )

        objects.append(
            (
                f"<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light "
                f"/Encoding /UniGB-UCS2-H /DescendantFonts [{descendant_font_id} 0 R] >>"
            ).encode("ascii")
        )
        objects.append(
            b"<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light "
            b"/CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 2 >> >>"
        )

        pdf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = [0]
        for obj_id, body in enumerate(objects, 1):
            offsets.append(len(pdf))
            pdf.extend(f"{obj_id} 0 obj\n".encode("ascii"))
            pdf.extend(body)
            pdf.extend(b"\nendobj\n")

        xref_offset = len(pdf)
        pdf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
        pdf.extend(b"0000000000 65535 f \n")
        for offset in offsets[1:]:
            pdf.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
        pdf.extend(
            f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
            f"startxref\n{xref_offset}\n%%EOF\n".encode("ascii")
        )
        return bytes(pdf)

    def _pdf_page_stream(self, lines: list[str], x: int, y: int, line_height: int) -> bytes:
        commands = ["BT", "/F1 12 Tf", f"1 0 0 1 {x} {y} Tm", f"{line_height} TL"]
        for index, line in enumerate(lines):
            if index:
                commands.append("T*")
            commands.append(f"<{line.encode('utf-16-be').hex().upper()}> Tj")
        commands.append("ET")
        return "\n".join(commands).encode("ascii")
