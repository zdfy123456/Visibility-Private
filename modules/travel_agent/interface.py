"""Travel Agent orchestrator - full pipeline coordinator."""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

@dataclass
class TravelAssessRequest:
    file_path: str = ""
    original_filename: str = ""
    age_group: str = ""
    health_tags: list = field(default_factory=list)

@dataclass
class TravelAssessResult:
    success: bool
    itinerary_id: str = ""
    risk_level: str = ""
    overall_score: float = 0.0
    dimension_scores: dict = field(default_factory=dict)
    triggered_kill_rules: list = field(default_factory=list)
    stacking_risks: list = field(default_factory=list)
    fix_suggestions: list = field(default_factory=list)
    error: Optional[str] = None
    metadata: dict = field(default_factory=dict)

class TravelAgent(ABC):
    name: str = "travel_agent"
    pipeline_steps: tuple = ("document_parser", "llm_extractor", "risk_engine", "report_generator")

    @abstractmethod
    async def run(self, request: TravelAssessRequest) -> TravelAssessResult:
        ...

    @abstractmethod
    async def run_step(self, step_name: str, context: dict) -> dict:
        ...
