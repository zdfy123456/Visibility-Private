"""Document Parser Agent interface - Step 1 of the pipeline."""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

@dataclass
class ParserInput:
    file_path: str
    original_filename: str = ""

@dataclass
class ParserOutput:
    raw_text: str
    page_count: Optional[int] = None
    parse_duration_ms: float = 0.0

@dataclass
class ParserResult:
    success: bool
    data: Optional[ParserOutput] = None
    error: Optional[str] = None
    metadata: dict = field(default_factory=dict)

class DocumentParserAgent(ABC):
    name: str = "document_parser"
    allowed_extensions: tuple = (".docx", ".pdf")
    max_file_size_mb: int = 10

    @abstractmethod
    async def parse(self, input: ParserInput) -> ParserResult:
        ...
