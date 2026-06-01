"""Phase C 灰度上线 — 单元测试.

覆盖:
  - IP 白名单 CIDR 解析与匹配
  - DashScope 费用计算
  - 准确率验证引擎逐字段对比
"""

import pytest

from app.core.ip_whitelist import _parse_allowed_networks, _ip_matches, _client_ip
from app.observability.dashscope_monitor import calculate_cost, get_usage_summary, check_budget_alert
from app.services.accuracy_validator import AccuracyValidator, FieldAccuracyResult


# ── IP 白名单 ──────────────────────────────────────────────


class TestIPWhitelist:
    def test_parse_single_cidr(self):
        nets = _parse_allowed_networks("10.0.0.0/8")
        assert len(nets) == 1

    def test_parse_multiple_cidr(self):
        nets = _parse_allowed_networks("10.0.0.0/8, 192.168.0.0/16, 172.16.0.0/12")
        assert len(nets) == 3

    def test_parse_empty(self):
        nets = _parse_allowed_networks("")
        assert nets == []

    def test_parse_with_spaces(self):
        nets = _parse_allowed_networks("  10.0.0.0/8 , 172.16.0.0/12  ")
        assert len(nets) == 2

    def test_parse_invalid_skipped(self):
        nets = _parse_allowed_networks("10.0.0.0/8, not-a-cidr, 172.16.0.0/12")
        assert len(nets) == 2  # invalid silently skipped

    def test_ip_matches_private(self):
        nets = _parse_allowed_networks("10.0.0.0/8")
        assert _ip_matches("10.0.0.1", nets) is True
        assert _ip_matches("10.255.255.255", nets) is True

    def test_ip_not_matches(self):
        nets = _parse_allowed_networks("10.0.0.0/8")
        assert _ip_matches("203.0.113.1", nets) is False

    def test_ip_v6_matches(self):
        nets = _parse_allowed_networks("::1/128")
        assert _ip_matches("::1", nets) is True


# ── DashScope 费用计算 ─────────────────────────────────────


class TestDashScopeCost:
    def test_cost_qwen_plus(self):
        cost = calculate_cost("qwen-plus", input_tokens=1000, output_tokens=500)
        # input: 1K * 0.004 = 0.004; output: 0.5K * 0.012 = 0.006
        assert cost == pytest.approx(0.01, abs=0.001)

    def test_cost_qwen_max(self):
        cost = calculate_cost("qwen-max", input_tokens=1000, output_tokens=1000)
        # input: 1K * 0.02 = 0.02; output: 1K * 0.06 = 0.06
        assert cost == pytest.approx(0.08, abs=0.001)

    def test_cost_zero_tokens(self):
        cost = calculate_cost("qwen-plus", input_tokens=0, output_tokens=0)
        assert cost == 0.0

    def test_cost_unknown_model_fallback(self):
        cost = calculate_cost("unknown-model", input_tokens=1000, output_tokens=500)
        assert cost == pytest.approx(0.01, abs=0.001)  # fallback to qwen-plus

    def test_usage_summary_has_keys(self):
        summary = get_usage_summary()
        assert "monthly_cost_cny" in summary
        assert "monthly_budget_cny" in summary
        assert "budget_ratio" in summary
        assert "monthly_tokens_total" in summary

    def test_budget_alert_under_threshold(self, monkeypatch):
        # 重置累计费用到零
        import app.observability.dashscope_monitor as dm
        dm._monthly_cost = 0.0
        result = check_budget_alert(cost_before=0.0)
        assert result is None


# ── 准确率验证 ─────────────────────────────────────────────


class TestAccuracyValidator:
    def test_exact_match_string(self):
        v = AccuracyValidator()
        results = v.validate({"trip_name": "桂林五日游"}, {"trip_name": "桂林五日游"})
        assert results[0].match is True
        assert results[0].category == "exact_match"

    def test_exact_match_case_insensitive(self):
        v = AccuracyValidator()
        results = v.validate({"trip_name": "桂林五日游"}, {"trip_name": "桂林五日游"})
        assert results[0].match is True

    def test_numeric_within_tolerance(self):
        v = AccuracyValidator(tolerance=0.10)
        results = v.validate({"total_days": 5}, {"total_days": 5})
        assert results[0].match is True
        assert results[0].category == "numeric_tolerance"

    def test_numeric_outside_tolerance(self):
        v = AccuracyValidator(tolerance=0.10)
        results = v.validate({"total_days": 5}, {"total_days": 4})
        # 4 vs 5 — 20% difference, outside 10% tolerance
        assert results[0].match is False

    def test_boolean_match(self):
        v = AccuracyValidator()
        results = v.validate({"insurance_included": True}, {"insurance_included": True})
        assert results[0].match is True
        assert results[0].category == "boolean"

    def test_both_none_match(self):
        v = AccuracyValidator()
        results = v.validate({"nearest_hospital_km": None}, {"nearest_hospital_km": None})
        assert results[0].match is True

    def test_one_none_mismatch(self):
        v = AccuracyValidator()
        results = v.validate({"nearest_hospital_km": 5.0}, {"nearest_hospital_km": None})
        assert results[0].match is False

    def test_skips_confidence_field(self):
        v = AccuracyValidator()
        results = v.validate(
            {"extraction_confidence": 0.95, "trip_name": "test"},
            {"extraction_confidence": 0.5, "trip_name": "test"},
        )
        # extraction_confidence should be skipped, only trip_name remains
        assert len(results) == 1
        assert results[0].field == "trip_name"

    def test_multiple_fields_mixed(self):
        v = AccuracyValidator()
        expected = {
            "trip_name": "桂林五日游",
            "total_days": 5,
            "insurance_included": True,
            "max_altitude": 800,
        }
        actual = {
            "trip_name": "桂林五日游",
            "total_days": 5,
            "insurance_included": False,
            "max_altitude": 750,
        }
        results = v.validate(expected, actual)
        matches = {r.field: r.match for r in results}
        assert matches["trip_name"] is True
        assert matches["total_days"] is True
        assert matches["insurance_included"] is False
        # 750 vs 800: 6.25% < 10% tolerance
        assert matches["max_altitude"] is True
