"""Pydantic schemas for generated Study Outputs."""
from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class RevisionSheetCreate(BaseModel):
    """Request payload to generate a revision sheet from course or document notes."""

    course_id: Optional[UUID] = None
    document_id: Optional[UUID] = None
    title: Optional[str] = Field(None, max_length=255)

    @model_validator(mode="after")
    def _require_target(self) -> "RevisionSheetCreate":
        if self.course_id is None and self.document_id is None:
            raise ValueError("Either course_id or document_id must be provided.")
        return self


class StudyOutputResponse(BaseModel):
    """Serialized study output returned to clients."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    course_id: Optional[UUID] = None
    document_id: Optional[UUID] = None
    output_type: str
    title: str
    content: str
    created_at: datetime
    updated_at: datetime


class StudyOutputListResponse(BaseModel):
    """List wrapper for study outputs."""

    items: List[StudyOutputResponse]
