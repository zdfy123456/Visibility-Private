"""Report Generator Agent interface - Step 4 of the pipeline."""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

@dataclass
class FixSuggestion:
    target: str
    suggestion: str
    expected_score_reduction: float = 0.0

@dataclass
class ReportInput:
    risk_result: dict = field(default_factory=dict)
    structured_data: dict = field(default_factory=dict)
    itinerary_id: str = ""
    original_filename: str = ""

@dataclass
class ReportOutput:
    report_json: dict = field(default_factory=dict)
    report_html: str = ""

    @property
    def risk_level(self) -> str:
        return self.report_json.get("risk_level", "unknown")

    @property
    def overall_score(self) -> float:
        return self.report_json.get("overall_score", 0.0)

@dataclass
class ReportResult:
    success: bool
    data: Optional[ReportOutput] = None
    error: Optional[str] = None
    metadata: dict = field(default_factory=dict)

class ReportGeneratorAgent(ABC):
    name: str = "report_generator"
    html_template: str = "default"

    @abstractmethod
    async def generate(self, input: ReportInput) -> ReportResult:
        ...

    @abstractmethod
    def render_html(self, report_json: dict) -> str:
        ...
