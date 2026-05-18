"""Write the full LLM extractor implementation."""
import os
BASE = os.path.join(os.path.dirname(__file__), "..", "backend", "app", "services")
TARGET = os.path.join(BASE, "llm_extractor.py")

CODE = r'''
"""LLM 结构化提取服务 -- raw_text -> structured_data."""
import hashlib, json, re
from openai import AsyncOpenAI
from app.agent.base import BaseTool, ToolResult
from app.data.llm_prompts import get_system_prompt, get_extraction_prompt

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

DASHSCOPE_URL = "https://dashscope.aliyuncs.com/compatible-mode/v1"
CONFIDENCE_THRESHOLD = 0.6


class LLMExtractorTool(BaseTool):
    name = "llm_extractor"
    description = "LLM 提取结构化行程数据"
    input_schema = {
        "type": "object",
        "properties": {
            "raw_text": {"type": "string"},
            "health_tags": {"type": "array", "items": {"type": "string"}}},
        "required": ["raw_text"]}

    def __init__(self, api_key="", model="qwen-plus", max_tokens=4000,
                 max_retries=2, redis_client=None, cache_ttl=3600):
        self.api_key = api_key; self.model = model
        self.max_tokens = max_tokens; self.max_retries = max_retries
        self.redis_client = redis_client; self.cache_ttl = cache_ttl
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
        ck = f"llm:{self._hash(raw_text)}"
        if self.redis_client:
            cached = await self._cache_get(ck)
            if cached:
                return ToolResult(success=True, data=cached,
                    metadata={"cache_hit":True,"tokens_used":0,"retry_count":0})
        msgs = self._build_messages(raw_text, health_tags)
        last_err = None; attempts = 0
        for i in range(self.max_retries + 1):
            attempts = i
            try:
                resp = await self._call_llm(msgs)
                parsed = self._extract_json(resp)
                validated = self._validate_output(parsed)
                conf = validated.get("extraction_confidence", 0)
                needs = conf < CONFIDENCE_THRESHOLD
                result = ToolResult(success=True, data=validated,
                    metadata={"retry_count":attempts,
                        "tokens_used":resp.get("usage",{}).get("total_tokens",0),
                        "cache_hit":False, "needs_review":needs})
                if self.redis_client:
                    await self._cache_set(ck, validated)
                return result
            except (json.JSONDecodeError, ValueError, KeyError) as e:
                last_err = str(e)
            except Exception as e:
                last_err = str(e); break
        return ToolResult(success=False,
            error=f"LLM failed after {attempts} retries: {last_err}",
            metadata={"retry_count":attempts})

    def _hash(self, t): return hashlib.sha256(t.encode()).hexdigest()
    def _compute_hash(self, t): return self._hash(t)

    def _build_messages(self, raw_text, health_tags=None):
        system = get_system_prompt()
        schema = json.dumps(LLM_OUTPUT_SCHEMA, ensure_ascii=False, indent=2)
        user = get_extraction_prompt().format(raw_text=raw_text, json_schema=schema)
        if health_tags:
            user += f"\n\n## Health Tags\nTarget: {', '.join(health_tags)}"
        user = f"<itinerary_document>\n{user}\n</itinerary_document>"
        return [{"role":"system","content":system},{"role":"user","content":user}]

    async def _call_llm(self, messages):
        c = await self.client.chat.completions.create(
            model=self.model, messages=messages,
            max_tokens=self.max_tokens, temperature=0.1)
        return {"content":c.choices[0].message.content,
                "usage":{"total_tokens":c.usage.total_tokens if c.usage else 0}}

    def _extract_json(self, response):
        content = response.get("content","")
        m = re.search(r"<extracted_data>\s*(.*?)\s*</extracted_data>", content, re.DOTALL)
        if m: return json.loads(m.group(1))
        m = re.search(r"```(?:json)?\s*(.*?)\s*```", content, re.DOTALL)
        if m: return json.loads(m.group(1))
        return json.loads(content)

    def _validate_output(self, raw):
        r = dict(ALL_FIELDS); r.update(raw)
        c = r.get("extraction_confidence", 0)
        if c is not None: r["extraction_confidence"] = max(0.0, min(1.0, float(c)))
        td = r.get("total_days")
        if td is not None and not isinstance(td, int): r["total_days"] = int(td)
        return r

    async def _cache_get(self, key):
        try:
            d = await self.redis_client.get(key)
            return json.loads(d) if d else None
        except Exception: return None

    async def _cache_set(self, key, data):
        try:
            await self.redis_client.setex(key, self.cache_ttl,
                json.dumps(data, ensure_ascii=False))
        except Exception: pass
'''


def main():
    with open(TARGET, "w", encoding="utf-8") as f:
        f.write(CODE.lstrip())
    print(f"OK: wrote {len(CODE)} bytes to {TARGET}")


if __name__ == "__main__":
    main()
