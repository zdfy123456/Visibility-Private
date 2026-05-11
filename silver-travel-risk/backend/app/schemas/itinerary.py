"""行程 Pydantic Schema."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class ItineraryCreate(BaseModel):
    title: str | None = None
    age_group: str | None = None
    health_tags: list[str] = Field(default_factory=list)


class ItineraryResponse(BaseModel):
    id: UUID
    title: str | None
    original_filename: str | None
    status: str
    age_group: str | None
    health_tags: list[str] | None
    created_at: datetime

    model_config = {"from_attributes": True}
