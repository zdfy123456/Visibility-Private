"""Recommend agent tests."""
import pytest
from unittest.mock import AsyncMock, MagicMock

from app.agent.recommend_agent import RecommendAgent
from app.agent.base import ToolResult


@pytest.fixture
def risk_result():
    return {
        "risk_level": "高风险",
        "overall_score": 55,
        "dimension_scores": {
            "physical": 50, "medical": 60,
            "dignity": 20, "liability": 30, "experience": 15,
        },
        "triggered_kill_rules": [
            {"rule_id": "K001", "reason": "海拔超过3500m"},
        ],
        "stacking_risks": [
            {"conditions": ["high_altitude", "long_walk"],
             "bonus_score": 20, "description": "高海拔+长步行叠加"},
        ],
        "fix_suggestions": [],
    }


@pytest.mark.asyncio
async def test_rule_based_recommend(risk_result):
    """Rule-based recommend works without LLM."""
    agent = RecommendAgent(llm_client=None)
    result = await agent.execute(risk_result=risk_result, use_llm=False)
    assert result.success
    assert len(result.data["recommendations"]) > 0
    assert result.data["source"] == "rule_based"
    assert result.data["confidence"] == 0.70


@pytest.mark.asyncio
async def test_recommend_sorts_by_score_reduction(risk_result):
    """Recommendations sorted by expected_score_reduction descending."""
    agent = RecommendAgent(llm_client=None)
    result = await agent.execute(risk_result=risk_result, use_llm=False)
    recs = result.data["recommendations"]
    scores = [r["expected_score_reduction"] for r in recs]
    assert scores == sorted(scores, reverse=True)


@pytest.mark.asyncio
async def test_recommend_max_5_items(risk_result):
    """At most 5 recommendations returned."""
    agent = RecommendAgent(llm_client=None)
    result = await agent.execute(risk_result=risk_result, use_llm=False)
    assert len(result.data["recommendations"]) <= 5


@pytest.mark.asyncio
async def test_recommend_empty_result_handled():
    """Empty risk result handled gracefully."""
    agent = RecommendAgent(llm_client=None)
    result = await agent.execute(risk_result={"dimension_scores": {}, "triggered_kill_rules": []}, use_llm=False)
    assert result.success
    assert len(result.data["recommendations"]) == 0


@pytest.mark.asyncio
async def test_recommend_with_llm_mock(risk_result):
    """LLM-based recommend works with mock client."""
    mock_client = AsyncMock()
    mock_choice = MagicMock()
    mock_choice.message.content = '[{"target":"行程","suggestion":"调整海拔","expected_score_reduction":15}]'
    mock_response = MagicMock()
    mock_response.choices = [mock_choice]
    mock_client.chat.completions.create = AsyncMock(return_value=mock_response)

    agent = RecommendAgent(llm_client=mock_client, model="qwen-plus")
    result = await agent.execute(risk_result=risk_result, use_llm=True)
    assert result.success
    assert result.data["source"] == "llm"
    assert result.data["confidence"] == 0.85
