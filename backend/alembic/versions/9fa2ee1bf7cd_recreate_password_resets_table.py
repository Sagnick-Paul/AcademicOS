"""recreate_password_resets_table

Revision ID: 9fa2ee1bf7cd
Revises: ed82595e1840
Create Date: 2026-09-20 14:15:06.641702

"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '9fa2ee1bf7cd'
down_revision: Union[str, None] = 'ed82595e1840'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'password_resets',
        sa.Column('id', sa.UUID(), server_default=sa.text('gen_random_uuid()'), autoincrement=False, nullable=False),
        sa.Column('user_id', sa.UUID(), autoincrement=False, nullable=False),
        sa.Column('token_hash', sa.TEXT(), autoincrement=False, nullable=False),
        sa.Column('expires_at', postgresql.TIMESTAMP(timezone=True), autoincrement=False, nullable=False),
        sa.Column('used_at', postgresql.TIMESTAMP(timezone=True), autoincrement=False, nullable=True),
        sa.Column('created_at', postgresql.TIMESTAMP(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), autoincrement=False, nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], name='password_resets_user_id_fkey', ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id', name='password_resets_pkey')
    )


def downgrade() -> None:
    op.drop_table('password_resets')
