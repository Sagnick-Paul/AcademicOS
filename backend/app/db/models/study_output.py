"""StudyOutput ORM model for generated study materials (e.g. Revision Sheets)."""
from __future__ import annotations

from typing import Optional
from uuid import UUID

from sqlalchemy import ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPKMixin


class StudyOutput(UUIDPKMixin, TimestampMixin, Base):
    """A generated study artifact (such as a Revision Sheet) owned by a user."""

    __tablename__ = "study_outputs"
    __table_args__ = (
        Index("ix_study_outputs_user_created", "user_id", "created_at"),
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    course_id: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("courses.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    document_id: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("documents.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    output_type: Mapped[str] = mapped_column(
        String(length=64), nullable=False, default="revision_sheet"
    )
    title: Mapped[str] = mapped_column(
        String(length=255), nullable=False
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
