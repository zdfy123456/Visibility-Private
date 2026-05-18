"""LLM 提取器测试 — TDD RED phase.

测试覆盖: 有效文本提取, 无效JSON重试, XML标签解析,
置信度标记, 空输入, Pydantic校验, 缓存行为.
"""
import json
import pytest
from unittest.mock import AsyncMock, MagicMock

pytestmark = pytest.mark.asyncio

from app.agent.base import ToolResult
from app.services.llm_extractor import LLMExtractorTool


VALID_LLM_DATA = {
    "trip_name": "云南丽江五日游",
    "total_days": 5,
    "max_altitude": 4506,
    "max_daily_walking_meters": 8000,
    "max_consecutive_active_days": 4,
    "avg_free_time_hours": None,
    "daily_avg_sites": None,
    "earliest_departure_time": None,
    "has_rest_day": False,
    "nearest_hospital_km": 10,
    "medical_access_guaranteed": True,
    "has_emergency_procedure": None,
    "has_forced_shopping": False,
    "room_sharing_forced": False,
    "has_senior_meal_option": True,
    "insurance_included": True,
    "has_24h_service": True,
    "extraction_confidence": 0.92,
    "daily_schedules": [
        {"day": 1, "activities": "抵达丽江", "walking_meters": None, "start_time": None},
    ],
}

LOW_CONFIDENCE_DATA = {**VALID_LLM_DATA, "extraction_confidence": 0.45}


def _wrap_xml(data: dict) -> str:
    return f"<extracted_data>{json.dumps(data, ensure_ascii=False)}</extracted_data>"


def _make_mock_client(response_data: dict):
    mock = MagicMock()
    mock.chat = MagicMock()
    mock.chat.completions = MagicMock()
    mock.chat.completions.create = AsyncMock(return_value=MagicMock(
        choices=[MagicMock(message=MagicMock(content=_wrap_xml(response_data)))],
        usage=MagicMock(total_tokens=1200),
    ))
    return mock


class TestLLMExtractorHappyPath:

    async def test_extracts_structured_data(self):
        """有效文本 → 返回 structured_data"""
        client = _make_mock_client(VALID_LLM_DATA)
        tool = LLMExtractorTool(api_key="test-key")
        tool._client = client

        result = await tool.execute(raw_text="第一天抵达丽江。第二天玉龙雪山4506m...")

        assert result.success is True
        assert result.data["trip_name"] == "云南丽江五日游"
        assert result.data["total_days"] == 5

    async def test_parses_xml_wrapped_response(self):
        """LLM 返回 <extracted_data> XML 标签 → 解析内部 JSON"""
        client = _make_mock_client(VALID_LLM_DATA)
        tool = LLMExtractorTool(api_key="test-key")
        tool._client = client

        result = await tool.execute(raw_text="测试行程")

        assert result.success is True
        assert result.data["trip_name"] == "云南丽江五日游"


class TestLLMExtractorErrors:

    async def test_fails_on_empty_raw_text(self):
        """raw_text 为空 → 立即失败"""
        tool = LLMExtractorTool(api_key="test-key")
        result = await tool.execute(raw_text="")
        assert result.success is False

    async def test_fails_on_invalid_json(self):
        """LLM 返回无效 JSON → 重试后失败"""
        mock = MagicMock()
        mock.chat.completions.create = AsyncMock(return_value=MagicMock(
            choices=[MagicMock(message=MagicMock(content="not valid json at all"))],
            usage=MagicMock(total_tokens=50),
        ))
        tool = LLMExtractorTool(api_key="test-key", max_retries=1)
        tool._client = mock

        result = await tool.execute(raw_text="行程文本")
        assert result.success is False

    async def test_marks_low_confidence(self):
        """置信度 < 0.6 → metadata.needs_review"""
        client = _make_mock_client(LOW_CONFIDENCE_DATA)
        tool = LLMExtractorTool(api_key="test-key")
        tool._client = client

        result = await tool.execute(raw_text="行程文本")
        assert result.success is True
        assert result.metadata.get("needs_review") is True


class TestLLMExtractorValidation:

    async def test_fills_missing_fields(self):
        """缺失字段 → 补全为 null"""
        incomplete = {"trip_name": "测试", "total_days": 3}
        tool = LLMExtractorTool(api_key="test-key")
        result = tool._validate_output(incomplete)
        assert result["trip_name"] == "测试"
        assert result["max_altitude"] is None
        assert result["has_rest_day"] is None

    async def test_clamps_confidence(self):
        """extraction_confidence > 1.0 → clamp to 1.0"""
        tool = LLMExtractorTool(api_key="test-key")
        result = tool._validate_output({**VALID_LLM_DATA, "extraction_confidence": 1.5})
        assert result["extraction_confidence"] == 1.0


class TestLLMExtractorCache:

    async def test_cache_hit_skips_api(self):
        """缓存命中 → 不调 API，直接返回"""
        mock_redis = MagicMock()
        mock_redis.get = AsyncMock(return_value=json.dumps(VALID_LLM_DATA).encode())
        client = _make_mock_client(VALID_LLM_DATA)
        tool = LLMExtractorTool(api_key="test-key", redis_client=mock_redis)
        tool._client = client

        result = await tool.execute(raw_text="行程文本")
        assert result.success is True
        assert result.metadata.get("cache_hit") is True
        client.chat.completions.create.assert_not_called()
