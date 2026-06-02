"""LLM 结构化提取服务 -- raw_text -> structured_data.

缓存策略: L1(in-memory) + L2(Redis) 24h TTL, 1h SWR.
"""
import asyncio
import hashlib
import json
import re
from typing import ClassVar

from openai import APIConnectionError, APIStatusError, APITimeoutError, AsyncOpenAI

from app.agent.base import BaseTool, ToolResult
from app.cache.config import CACHE_POLICIES
from app.cache.policy import CacheNamespace
from app.config import settings as _llm_settings
from app.data.llm_prompts import get_extraction_prompt, get_system_prompt
from app.observability.dashscope_monitor import check_budget_alert, record_llm_cost

LLM_OUTPUT_SCHEMA = {
    "type": "object", "required": ["trip_name", "total_days"],
    "properties": {
        "trip_name": {"type": "string"},
        "total_days": {"type": "integer", "minimum": 1},
        "max_altitude": {"type": ["number", "null"]},
        "max_daily_walking_meters": {"type": ["number", "null"]},
        "max_consecutive_active_days": {"type": ["integer", "null"]},
        "avg_free_time_hours": {"type": ["number", "null"]},
        "daily_avg_sites": {"type": ["number", "null"]},
        "earliest_departure_time": {"type": ["string", "null"]},
        "has_rest_day": {"type": ["boolean", "null"]},
        "nearest_hospital_km": {"type": ["number", "null"]},
        "medical_access_guaranteed": {"type": ["boolean", "null"]},
        "has_emergency_procedure": {"type": ["boolean", "null"]},
        "has_forced_shopping": {"type": ["boolean", "null"]},
        "room_sharing_forced": {"type": ["boolean", "null"]},
        "has_senior_meal_option": {"type": ["boolean", "null"]},
        "insurance_included": {"type": ["boolean", "null"]},
        "has_24h_service": {"type": ["boolean", "null"]},
        "extraction_confidence": {"type": "number", "minimum": 0, "maximum": 1},
        "daily_schedules": {"type": "array", "items": {
            "type": "object", "properties": {
                "day": {"type": "integer"}, "activities": {"type": "string"},
                "walking_meters": {"type": "number"}, "start_time": {"type": "string"}}}}}}

ALL_FIELDS = dict.fromkeys([
    "trip_name","total_days","max_altitude","max_daily_walking_meters",
    "max_consecutive_active_days","avg_free_time_hours","daily_avg_sites",
    "earliest_departure_time","has_rest_day","nearest_hospital_km",
    "medical_access_guaranteed","has_emergency_procedure","has_forced_shopping",
    "room_sharing_forced","has_senior_meal_option","insurance_included",
    "has_24h_service"], None)
ALL_FIELDS["extraction_confidence"] = 0.0
ALL_FIELDS["daily_schedules"] = []

DASHSCOPE_URL = _llm_settings.LLM_BASE_URL
CONFIDENCE_THRESHOLD = 0.6
_llm_semaphore: asyncio.Semaphore | None = None


def _get_llm_semaphore(max_concurrent: int = 5) -> asyncio.Semaphore:
    global _llm_semaphore
    if _llm_semaphore is None:
        _llm_semaphore = asyncio.Semaphore(max_concurrent)
    return _llm_semaphore


class LLMExtractorTool(BaseTool):
    name = "llm_extractor"
    description = "LLM 提取结构化行程数据"
    input_schema: ClassVar[dict[str, object]] = {
        "type": "object",
        "properties": {
            "raw_text": {"type": "string"},
            "health_tags": {"type": "array", "items": {"type": "string"}}},
        "required": ["raw_text"]}

    def __init__(self, api_key="", model="qwen-plus", max_tokens=4000,
                 max_retries=2, redis_client=None, cache_ttl=3600,
                 cache_manager=None):
        self.api_key = api_key
        self.model = model
        self.max_tokens = max_tokens
        self.max_retries = max_retries
        self.redis_client = redis_client
        self.cache_ttl = cache_ttl
        self._cache_manager = cache_manager  # CacheManager (L1+L2+L3)
        self._client = None

    @property
    def client(self):
        if self._client is None:
            self._client = AsyncOpenAI(api_key=self.api_key, base_url=DASHSCOPE_URL)
        return self._client

    async def execute(self, raw_text="", health_tags=None, **kwargs):
        if not raw_text or not raw_text.strip():
            return ToolResult(success=False, error="raw_text is empty")
        health_tags = health_tags or []
        content_hash = self._hash(raw_text)

        # ── 三层缓存 L1→L2→L3 ──
        if self._cache_manager is not None:
            policy = CACHE_POLICIES[CacheNamespace.LLM_EXTRACTION]
            cached_value = await self._cache_manager.get_or_compute(
                content_hash,
                policy,
                self._do_extract,
                raw_text,
                health_tags,
            )
            if isinstance(cached_value, ToolResult):
                return cached_value
            return ToolResult(
                success=True,
                data=cached_value,
                metadata={"cache_hit": True, "tokens_used": 0, "retry_count": 0},
            )

        # ── 向后兼容: 旧版 Redis 缓存路径 ──
        ck = f"llm:{content_hash}"
        if self.redis_client:
            cached = await self._cache_get(ck)
            if cached:
                return ToolResult(success=True, data=cached,
                    metadata={"cache_hit":True,"tokens_used":0,"retry_count":0})

        result = await self._do_extract(raw_text, health_tags)
        if result.success and self.redis_client:
            await self._cache_set(ck, result.data)
        return result

    @staticmethod
    def _hash(text: str) -> str:
        return hashlib.sha256(text.encode()).hexdigest()

    def _build_messages(self, raw_text, health_tags=None):
        from app.data.llm_prompts import get_all_few_shots

        system = get_system_prompt()
        schema = json.dumps(LLM_OUTPUT_SCHEMA, ensure_ascii=False, indent=2)
        safe_text = raw_text.replace("</itinerary_document>", "<\\/itinerary_document>")

        # Format health_tags
        tags = health_tags or []
        safe_tags = ", ".join(t.replace(",", " ").replace("\n", " ") for t in tags)
        health_tags_str = f"Target: {safe_tags}" if safe_tags else "(none)"

        # Format few_shot examples
        few_shots = get_all_few_shots()
        few_shot_str = json.dumps(few_shots, ensure_ascii=False, indent=2) if few_shots else "(none)"

        user = get_extraction_prompt().format(
            raw_text=safe_text,
            json_schema=schema,
            health_tags=health_tags_str,
            few_shot_examples=few_shot_str,
        )
        user = f"<itinerary_document>\n{user}\n</itinerary_document>"
        return [{"role":"system","content":system},{"role":"user","content":user}]

    async def _call_llm(self, messages):
        sem = _get_llm_semaphore()
        async with sem:
            c = await self.client.chat.completions.create(
                model=self.model, messages=messages,
                max_tokens=self.max_tokens, temperature=0.1)
        usage = c.usage
        def _usage_int(name: str) -> int:
            value = getattr(usage, name, 0) if usage else 0
            return value if isinstance(value, int) else 0
        return {
            "content": c.choices[0].message.content,
            "usage": {
                "total_tokens": _usage_int("total_tokens"),
                "prompt_tokens": _usage_int("prompt_tokens"),
                "completion_tokens": _usage_int("completion_tokens"),
            },
        }

    def _extract_json(self, response):
        content = response.get("content","")
        m = re.search(r"<extracted_data>\s*(.*?)\s*</extracted_data>", content, re.DOTALL)
        if m:
            return json.loads(m.group(1))
        m = re.search(r"```(?:json)?\s*(.*?)\s*```", content, re.DOTALL)
        if m:
            return json.loads(m.group(1))
        return json.loads(content)

    async def _do_extract(self, raw_text: str, health_tags: list | None = None) -> ToolResult:
        """实际执行 LLM 提取 (供 CacheManager 回调和向后兼容)."""
        health_tags = health_tags or []
        msgs = self._build_messages(raw_text, health_tags)
        last_err = None
        attempts = 0
        for i in range(self.max_retries + 1):
            attempts = i
            try:
                resp = await self._call_llm(msgs)
                parsed = self._extract_json(resp)
                validated = self._validate_output(parsed)
                conf = validated.get("extraction_confidence", 0)
                if conf < CONFIDENCE_THRESHOLD and i < self.max_retries:
                    last_err = f"Low confidence: {conf:.2f} < {CONFIDENCE_THRESHOLD}"
                    await asyncio.sleep(2 ** i)
                    continue
                # Phase C: 记录 DashScope 费用 + 预算告警
                usage = resp.get("usage", {})
                if not isinstance(usage, dict):
                    usage = {
                        "prompt_tokens": getattr(usage, "prompt_tokens", 0) or 0,
                        "completion_tokens": getattr(usage, "completion_tokens", 0) or 0,
                        "total_tokens": getattr(usage, "total_tokens", 0) or 0,
                    }
                record_llm_cost(
                    model=self.model,
                    input_tokens=usage.get("prompt_tokens", 0),
                    output_tokens=usage.get("completion_tokens", 0),
                )
                check_budget_alert()
                return ToolResult(
                    success=True,
                    data=validated,
                    metadata={
                        "retry_count": attempts,
                        "tokens_used": usage.get("total_tokens", 0),
                        "cache_hit": False,
                        "needs_review": conf < CONFIDENCE_THRESHOLD,
                    },
                )
            except (json.JSONDecodeError, ValueError, KeyError) as e:
                last_err = str(e)
                if i < self.max_retries:
                    await asyncio.sleep(2 ** i)
            except (APITimeoutError, APIConnectionError) as e:
                last_err = str(e)
                if i < self.max_retries:
                    await asyncio.sleep(2 ** i)
            except APIStatusError as e:
                if e.status_code >= 500 or e.status_code == 429:
                    last_err = str(e)
                    if i < self.max_retries:
                        await asyncio.sleep(2 ** i)
                else:
                    return ToolResult(
                        success=False,
                        error=f"LLM API error ({e.status_code}): {e.message}",
                        metadata={"retry_count": attempts},
                    )
            except Exception as e:
                last_err = str(e)
                if i < self.max_retries:
                    await asyncio.sleep(2 ** i)
        return ToolResult(
            success=False,
            error=f"LLM failed after {attempts} retries: {last_err}",
            metadata={"retry_count": attempts},
        )

    def _validate_output(self, raw):
        r = dict(ALL_FIELDS)
        r.update(raw)
        c = r.get("extraction_confidence", 0)
        if c is not None:
            r["extraction_confidence"] = max(0.0, min(1.0, float(c)))
        td = r.get("total_days")
        if td is not None and not isinstance(td, int):
            r["total_days"] = int(td)
        return r

    async def _cache_get(self, key):
        try:
            d = await self.redis_client.get(key)
            return json.loads(d) if d else None
        except Exception:
            import logging
            logging.getLogger("llm_extractor").warning("redis_cache_get_failed", exc_info=True)
            return None

    async def _cache_set(self, key, data):
        try:
            await self.redis_client.setex(key, self.cache_ttl,
                json.dumps(data, ensure_ascii=False))
        except Exception:
            import logging
            logging.getLogger("llm_extractor").warning("redis_cache_set_failed", exc_info=True)
