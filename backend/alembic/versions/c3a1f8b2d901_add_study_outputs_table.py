"""add study_outputs table

Revision ID: c3a1f8b2d901
Revises: 9fa2ee1bf7cd
Create Date: 2026-11-28 11:05:00.000000

"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "c3a1f8b2d901"
down_revision: Union[str, Sequence[str], None] = "9fa2ee1bf7cd"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "study_outputs",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("course_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("document_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("output_type", sa.String(length=64), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["course_id"], ["courses.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["document_id"], ["documents.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_study_outputs_user_id", "study_outputs", ["user_id"])
    op.create_index("ix_study_outputs_course_id", "study_outputs", ["course_id"])
    op.create_index("ix_study_outputs_document_id", "study_outputs", ["document_id"])
    op.create_index(
        "ix_study_outputs_user_created",
        "study_outputs",
        ["user_id", "created_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_study_outputs_user_created", table_name="study_outputs")
    op.drop_index("ix_study_outputs_document_id", table_name="study_outputs")
    op.drop_index("ix_study_outputs_course_id", table_name="study_outputs")
    op.drop_index("ix_study_outputs_user_id", table_name="study_outputs")
    op.drop_table("study_outputs")
