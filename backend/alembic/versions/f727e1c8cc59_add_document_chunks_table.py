"""add_document_chunks_table

Revision ID: f727e1c8cc59
Revises: c6b75eca055c
Create Date: 2026-09-19 20:57:29.729441

"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f727e1c8cc59'
down_revision: Union[str, None] = 'c6b75eca055c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create document_chunks table
    op.create_table(
        "document_chunks",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("document_id", sa.UUID(), nullable=False),
        sa.Column("chunk_index", sa.Integer(), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("page_number", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.ForeignKeyConstraint(["document_id"], ["documents.id"], ondelete="CASCADE"),
    )
    op.create_index("ix_document_chunks_document_id", "document_chunks", ["document_id"], unique=False)

    # 2. Add foreign key to chat_message_sources.chunk_id
    # Use raw SQL to handle the cast from String to UUID as requested by Postgres
    op.execute('ALTER TABLE chat_message_sources ALTER COLUMN chunk_id TYPE UUID USING chunk_id::uuid')

    op.create_foreign_key(
        "fk_chat_message_sources_chunk_id",
        "chat_message_sources",
        "document_chunks",
        ["chunk_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.alter_column("chat_message_sources", "chunk_id", nullable=False)



def downgrade() -> None:
    op.drop_constraint("fk_chat_message_sources_chunk_id", "chat_message_sources", type_="foreignkey")
    op.alter_column("chat_message_sources", "chunk_id", type_=sa.String(length=128), nullable=True)
    op.drop_table("document_chunks")
