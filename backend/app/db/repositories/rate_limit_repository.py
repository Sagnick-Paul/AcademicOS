"""Rate limiting store for password resets.

Implements a simple persistence layer for tracking reset requests.
Can be swapped for Redis without changing the service logic.
"""
from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import Column, DateTime, String, Integer, select, delete
from sqlalchemy.orm import Mapped, mapped_column
from app.db.base import Base, TimestampMixin

class RateLimitRequest(Base, TimestampMixin):
    """Tracks a single request for rate limiting purposes."""
    __tablename__ = "rate_limit_requests"

    # Composite key or unique index on (identifier, type) is usually better,
    # but for this simple version we just use a UUID PK.
    id: Mapped[str] = mapped_column(primary_key=True) # Use UUIDPKMixin if available
    identifier: Mapped[str] = mapped_column(String(length=255), index=True)
    request_type: Mapped[str] = mapped_column(String(length=50), index=True) # e.g. "forgot_password_email"
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc)
    )

class RateLimitRepository:
    """Simple Postgres-based rate limiter."""
    def __init__(self, session):
        self.session = session

    async def count_requests(self, identifier: str, request_type: str, window_seconds: int) -> int:
        """Count requests for an identifier within a time window."""
        from datetime import timedelta
        start_time = datetime.now(timezone.utc) - timedelta(seconds=window_seconds)

        # This is a simplified query; assumes RateLimitRequest is registered in Base
        from sqlalchemy import select
        stmt = select(RateLimitRequest).where(
            RateLimitRequest.identifier == identifier,
            RateLimitRequest.request_type == request_type,
            RateLimitRequest.created_at >= start_time
        )
        result = await self.session.execute(stmt)
        return len(result.scalars().all())

    async def record_request(self, identifier: str, request_type: str) -> None:
        """Record a new request."""
        import uuid
        req = RateLimitRequest(
            id=str(uuid.uuid4()),
            identifier=identifier,
            request_type=request_type
        )
        self.session.add(req)
