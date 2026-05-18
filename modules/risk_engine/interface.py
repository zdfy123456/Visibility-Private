"""Risk Engine Agent interface - Step 3 of the pipeline."""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

@dataclass
class StructuredData:
    trip_name: str = ""
    total_days: int = 0
    max_altitude: Optional[float] = None
    max_daily_walking_meters: Optional[float] = None
    max_consecutive_active_days: Optional[int] = None
    avg_free_time_hours: Optional[float] = None
    daily_avg_sites: Optional[float] = None
    earliest_departure_time: Optional[str] = None
    has_rest_day: Optional[bool] = None
    nearest_hospital_km: Optional[float] = None
    medical_access_guaranteed: Optional[bool] = None
    has_emergency_procedure: Optional[bool] = None
    has_forced_shopping: Optional[bool] = None
    room_sharing_forced: Optional[bool] = None
    has_senior_meal_option: Optional[bool] = None
    insurance_included: Optional[bool] = None
    has_24h_service: Optional[bool] = None
    extraction_confidence: float = 0.0

@dataclass
class KillRule:
    rule_id: str
    reason: str

@dataclass
class DimensionScores:
    physical: float = 0.0
    medical: float = 0.0
    dignity: float = 0.0
    liability: float = 0.0
    experience: float = 0.0

@dataclass
class StackingRisk:
    bonus_score: float
    description: str

@dataclass
class RiskEngineOutput:
    risk_level: str = "风险可控"
    overall_score: float = 0.0
    dimension_scores: DimensionScores = field(default_factory=DimensionScores)
    triggered_kill_rules: list = field(default_factory=list)
    triggered_dimension_rules: list = field(default_factory=list)
    stacking_risks: list = field(default_factory=list)

@dataclass
class RiskEngineResult:
    success: bool
    data: Optional[RiskEngineOutput] = None
    error: Optional[str] = None
    metadata: dict = field(default_factory=dict)

class RiskEngineAgent(ABC):
    name: str = "risk_engine"
    dimension_weights: dict = field(default_factory=lambda: {"physical":0.25,"medical":0.30,"dignity":0.20,"liability":0.15,"experience":0.10})

    @abstractmethod
    async def assess(self, structured_data: StructuredData, health_tags: list[str] | None = None) -> RiskEngineResult:
        ...
