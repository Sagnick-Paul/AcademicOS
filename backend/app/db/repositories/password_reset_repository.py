"""Password reset repository.

Handles persistence of reset tokens and their usage tracking.
"""
from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.password_reset import PasswordReset
from app.db.repositories.base import BaseRepository

class PasswordResetRepository(BaseRepository[PasswordReset]):
    """Async repository for :class:`app.db.models.password_reset.PasswordReset`."""

    model = PasswordReset

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session)

    async def get_by_token_hash(self, token_hash: str) -> PasswordReset | None:
        """Find a reset record by the hash of the token."""
        stmt = select(PasswordReset).where(PasswordReset.token_hash == token_hash)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def invalidate_all_for_user(self, user_id: UUID) -> None:
        """Invalidate all existing reset tokens for a user."""
        stmt = delete(PasswordReset).where(PasswordReset.user_id == user_id)
        await self.session.execute(stmt)
