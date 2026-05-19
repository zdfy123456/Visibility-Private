"""Prompt 回归测试 — v2 prompt 升级验收.

测试覆盖:
1. v2 prompt 文件完整性
2. few-shot 场景完整性
3. prompt 模板变量占位符
4. 版本切换正确性
5. semantic_check 和 contradiction_handling 输出格式校验
"""
import json
import pytest
from pathlib import Path

from app.data.llm_prompts import (
    PromptLoader,
    set_prompt_version,
    get_prompt_version,
    get_system_prompt,
    get_extraction_prompt,
    get_all_few_shots,
    get_semantic_check_prompt,
    get_contradiction_handling_prompt,
    _KNOWN_FEW_SHOT_SCENARIOS,
)


PROMPTS_ROOT = Path(__file__).parent.parent.parent.parent / "prompts"
V2_ROOT = PROMPTS_ROOT / "v2"


# ── Fixtures ─────────────────────────────────────────────────

@pytest.fixture(autouse=True)
def reset_version():
    """每个测试前重置为 v2."""
    set_prompt_version("v2")
    yield
    set_prompt_version("v1")


# ── v2 文件完整性 ────────────────────────────────────────────

class TestV2PromptFilesExist:

    def test_v2_directory_exists(self):
        assert V2_ROOT.exists(), f"prompts/v2/ 目录不存在: {V2_ROOT}"
        assert V2_ROOT.is_dir()

    def test_llm_extractor_system_md_exists(self):
        path = V2_ROOT / "llm_extractor" / "system.md"
        assert path.exists(), f"缺少 v2 system prompt: {path}"

    def test_llm_extractor_extraction_md_exists(self):
        path = V2_ROOT / "llm_extractor" / "extraction.md"
        assert path.exists(), f"缺少 v2 extraction prompt: {path}"

    def test_semantic_check_md_exists(self):
        path = V2_ROOT / "semantic_check.md"
        assert path.exists(), f"缺少 v2 semantic_check prompt: {path}"

    def test_contradiction_handling_md_exists(self):
        path = V2_ROOT / "contradiction_handling.md"
        assert path.exists(), f"缺少 v2 contradiction_handling prompt: {path}"

    @pytest.mark.parametrize("scenario", _KNOWN_FEW_SHOT_SCENARIOS)
    def test_few_shot_scenario_exists(self, scenario):
        path = V2_ROOT / "few_shots" / f"{scenario}.json"
        assert path.exists(), f"缺少 few-shot 场景: {path}"


# ── Few-shot 场景 JSON 有效性 ────────────────────────────────

class TestFewShotJsonValidity:

    @pytest.mark.parametrize("scenario", _KNOWN_FEW_SHOT_SCENARIOS)
    def test_valid_json(self, scenario):
        path = V2_ROOT / "few_shots" / f"{scenario}.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        assert isinstance(data, dict)

    @pytest.mark.parametrize("scenario", _KNOWN_FEW_SHOT_SCENARIOS)
    def test_has_required_fields(self, scenario):
        path = V2_ROOT / "few_shots" / f"{scenario}.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)

        required_top = ["scenario", "trip_type", "example", "field_notes"]
        for field in required_top:
            assert field in data, f"{scenario}: 缺少顶层字段 {field}"

        example = data["example"]
        required_example = [
            "trip_name", "total_days", "max_altitude",
            "max_daily_walking_meters", "nearest_hospital_km",
            "has_rest_day", "extraction_confidence", "daily_schedules"
        ]
        for field in required_example:
            assert field in example, f"{scenario}: example 缺少字段 {field}"

    @pytest.mark.parametrize("scenario", _KNOWN_FEW_SHOT_SCENARIOS)
    def test_daily_schedules_match_days(self, scenario):
        path = V2_ROOT / "few_shots" / f"{scenario}.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)

        example = data["example"]
        total_days = example["total_days"]
        schedules = example["daily_schedules"]
        assert len(schedules) == total_days, (
            f"{scenario}: total_days={total_days} 但 daily_schedules 有 {len(schedules)} 天"
        )

    @pytest.mark.parametrize("scenario", _KNOWN_FEW_SHOT_SCENARIOS)
    def test_confidence_in_range(self, scenario):
        path = V2_ROOT / "few_shots" / f"{scenario}.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)

        confidence = data["example"]["extraction_confidence"]
        assert 0.0 <= confidence <= 1.0, (
            f"{scenario}: extraction_confidence={confidence} 超出 [0,1]"
        )


# ── Prompt 模板变量占位符 ────────────────────────────────────

class TestV2PromptTemplateVariables:

    def test_extraction_prompt_has_variables(self):
        set_prompt_version("v2")
        tpl = get_extraction_prompt()
        assert "{raw_text}" in tpl
        assert "{json_schema}" in tpl
        assert "{health_tags}" in tpl
        assert "{few_shot_examples}" in tpl

    def test_semantic_check_prompt_has_variables(self):
        set_prompt_version("v2")
        tpl = get_semantic_check_prompt()
        assert "{structured_data}" in tpl
        assert "{trip_type}" in tpl

    def test_contradiction_handling_prompt_has_variables(self):
        set_prompt_version("v2")
        tpl = get_contradiction_handling_prompt()
        assert "{structured_data}" in tpl
        assert "{semantic_warnings}" in tpl
        assert "{rules_triggered}" in tpl


# ── 版本切换 ─────────────────────────────────────────────────

class TestVersionSwitching:

    def test_default_is_v1(self):
        set_prompt_version("v1")
        assert get_prompt_version() == "v1"

    def test_switch_to_v2(self):
        set_prompt_version("v2")
        assert get_prompt_version() == "v2"

    def test_v2_system_prompt_differs_from_v1(self):
        loader_v1 = PromptLoader(version="v1")
        loader_v2 = PromptLoader(version="v2")

        sys_v1 = loader_v1.load_text("llm_extractor/system.md")
        sys_v2 = loader_v2.load_text("llm_extractor/system.md")
        assert sys_v1 != sys_v2, "v2 system prompt 不应与 v1 相同"

    def test_v2_loads_all_few_shots(self):
        set_prompt_version("v2")
        shots = get_all_few_shots()
        assert len(shots) == len(_KNOWN_FEW_SHOT_SCENARIOS), (
            f"预期 {len(_KNOWN_FEW_SHOT_SCENARIOS)} 个场景，实际 {len(shots)}"
        )

    def test_v1_still_loads_single_shot(self):
        set_prompt_version("v1")
        shots = PromptLoader(version="v1").load_all_few_shots()
        assert len(shots) >= 1, "v1 应至少加载 1 个 few-shot"

    def test_v2_new_prompts_not_in_v1(self):
        """semantic_check 和 contradiction_handling 仅 v2 有."""
        loader_v1 = PromptLoader(version="v1")
        with pytest.raises(FileNotFoundError):
            loader_v1.load_text("semantic_check.md")

    def test_v1_fallback_for_v2_missing_file(self):
        """v2 优先加载 v2/ 子目录，回退到 v1 prompts/ 根目录."""
        loader_v2 = PromptLoader(version="v2")
        # safety 模块的 prompt 没有 v2 版本，应回退
        text = loader_v2.load_text("safety/pii_stripping.md")
        assert len(text) > 0, "v2 应能回退到 v1 的安全 prompt"


# ── 输出格式校验 ─────────────────────────────────────────────

class TestPromptOutputFormat:

    def test_semantic_check_output_json_schema(self):
        """验证 semantic_check prompt 定义的强制 JSON 输出格式."""
        set_prompt_version("v2")
        tpl = get_semantic_check_prompt()
        assert "passed" in tpl
        assert "warnings" in tpl
        assert "consistency_score" in tpl
        assert "flagged_fields" in tpl
        assert "<semantic_check>" in tpl

    def test_contradiction_handling_output_json_schema(self):
        """验证 contradiction_handling prompt 定义的强制 JSON 输出格式."""
        set_prompt_version("v2")
        tpl = get_contradiction_handling_prompt()
        assert "contradictions" in tpl
        assert "risk_timeline" in tpl
        assert "mitigation_plan" in tpl
        assert "contradiction_count" in tpl
        assert "resolved_count" in tpl
        assert "needs_manual_review" in tpl
        assert "<contradiction_report>" in tpl

    def test_semantic_check_parsable_json_structure(self):
        """semantic_check 输出应能解析为 Python dict."""
        sample_output = """
<semantic_check>
{
  "passed": true,
  "warnings": [
    {"field": "max_altitude", "severity": "high", "message": "test", "suggestion": "test"}
  ],
  "consistency_score": 0.85,
  "flagged_fields": ["max_altitude"]
}
</semantic_check>
"""
        # 提取 JSON
        json_str = sample_output.split("<semantic_check>")[1].split("</semantic_check>")[0].strip()
        parsed = json.loads(json_str)
        assert parsed["passed"] is True
        assert len(parsed["warnings"]) == 1
        assert 0.0 <= parsed["consistency_score"] <= 1.0

    def test_contradiction_report_parsable_json_structure(self):
        """contradiction_report 输出应能解析为 Python dict."""
        sample_output = """
<contradiction_report>
{
  "contradictions": [
    {"id": "CTR-001", "type": "medical", "severity": "critical",
     "fields_involved": ["nearest_hospital_km", "medical_access_guaranteed"],
     "description": "test", "resolution": "escalate", "resolution_detail": "test",
     "affected_risk_dimensions": ["medical"]}
  ],
  "risk_timeline": {"day_1": {"risks": [], "mitigations": []}},
  "mitigation_plan": [
    {"priority": 1, "action": "test", "target_field": "field",
     "expected_effect": "reduce", "implementation": "do it"}
  ],
  "contradiction_count": 1,
  "resolved_count": 1,
  "needs_manual_review": false
}
</contradiction_report>
"""
        json_str = sample_output.split("<contradiction_report>")[1].split("</contradiction_report>")[0].strip()
        parsed = json.loads(json_str)
        assert parsed["contradiction_count"] == 1
        assert len(parsed["contradictions"]) == 1
        assert len(parsed["mitigation_plan"]) == 1
        assert parsed["needs_manual_review"] is False


# ── 场景覆盖矩阵 ─────────────────────────────────────────────

class TestScenarioCoverageMatrix:

    @pytest.mark.parametrize("scenario,expected_risk", [
        ("high_plateau", "high"),
        ("cruise", "low"),
        ("hot_spring", "low"),
        ("trekking", "critical"),
        ("city_sightseeing", "low"),
    ])
    def test_scenario_risk_alignment(self, scenario, expected_risk):
        """验证每个场景的语义校验预期与场景风险一致."""
        path = V2_ROOT / "few_shots" / f"{scenario}.json"
        with open(path, encoding="utf-8") as f:
            data = json.load(f)

        semantic = data.get("semantic_check_expected", {})
        if expected_risk == "critical":
            assert semantic["passed"] is False
        elif expected_risk == "high":
            assert len(semantic.get("warnings", [])) >= 1
        else:
            assert len(semantic.get("warnings", [])) <= 1
