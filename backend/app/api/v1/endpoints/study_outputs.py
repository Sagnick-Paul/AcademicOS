"""Study Output endpoints (Revision Sheets)."""
from __future__ import annotations

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import _db_session_dep, get_current_active_user
from app.db.models.user import User
from app.llm.exceptions import LLMError
from app.schemas.study_output import (
    RevisionSheetCreate,
    StudyOutputListResponse,
    StudyOutputResponse,
)
from app.services.study_output_service import StudyOutputService

router = APIRouter()


@router.post(
    "/revision-sheet",
    response_model=StudyOutputResponse,
    status_code=status.HTTP_201_CREATED,
)
async def generate_revision_sheet(
    payload: RevisionSheetCreate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(_db_session_dep),
) -> StudyOutputResponse:
    """Generate and persist a revision sheet from uploaded notes."""
    service = StudyOutputService(session)
    try:
        output = await service.generate_revision_sheet(
            user_id=current_user.id,
            course_id=payload.course_id,
            document_id=payload.document_id,
            title=payload.title,
        )
        await session.commit()
        return StudyOutputResponse.model_validate(output)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except LLMError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"LLM service unavailable: {exc}",
        ) from exc


@router.get("/", response_model=StudyOutputListResponse)
async def list_study_outputs(
    course_id: Optional[UUID] = Query(None),
    document_id: Optional[UUID] = Query(None),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(_db_session_dep),
) -> StudyOutputListResponse:
    """List saved study outputs for the current user."""
    service = StudyOutputService(session)
    items = await service.list_outputs(
        user_id=current_user.id,
        course_id=course_id,
        document_id=document_id,
    )
    return StudyOutputListResponse(
        items=[StudyOutputResponse.model_validate(item) for item in items]
    )


@router.delete("/{output_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_study_output(
    output_id: UUID,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(_db_session_dep),
) -> Response:
    """Delete a saved study output."""
    service = StudyOutputService(session)
    deleted = await service.delete_output(
        user_id=current_user.id,
        output_id=output_id,
    )
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study output not found.",
        )
    await session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
