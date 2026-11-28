from __future__ import annotations
from typing import Sequence, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.repositories.course_repository import CourseRepository
from app.db.repositories.document_repository import DocumentRepository
from app.schemas.dashboard import DashboardSummaryResponse, Metric

class DashboardService:
    """
    Orchestrates the aggregation of dashboard metrics.
    Reuses CourseService and DocumentService logic via their repositories.
    """
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.course_repo = CourseRepository(session)
        self.doc_repo = DocumentRepository(session)

    async def get_summary(self, owner_id: UUID) -> DashboardSummaryResponse:
        """
        Aggregate current stats for a user.

        Explicitly marks non-implemented features as unavailable.
        """
        # 1. Fetch Real Course Count
        courses = await self.course_repo.list_for_owner(owner_id, limit=1)
        # Note: repository.list_for_owner returns Sequence.
        # For efficiency, we should ideally have a count() method,
        # but we reuse existing logic for now.

        # Since we need the actual count, we'll use the repo to get the full list
        # (or we can add a count method to the repo later).
        all_courses = await self.course_repo.list_for_owner(owner_id, skip=0, limit=1000)
        courses_count = len(all_courses)

        # 2. Fetch Real Document Count
        all_docs = await self.doc_repo.list_for_owner(owner_id, skip=0, limit=1000)
        docs_count = len(all_docs)

        return DashboardSummaryResponse(
            courses_count=Metric(value=courses_count, is_available=True),
            docs_count=Metric(value=docs_count, is_available=True),
            pending_tasks_count=Metric(value=None, is_available=False),
            academic_progress=Metric(value=None, is_available=False),
            analytics_available=False
        )
