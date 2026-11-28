"""Service for generating and managing Study Outputs (Revision Sheets)."""
from __future__ import annotations

from pathlib import Path
from typing import List, Optional
from uuid import UUID

from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.models.document import Document, DocumentChunk
from app.db.models.study_output import StudyOutput
from app.llm.provider import get_llm_provider
from app.llm.schemas import LLMMessage, LLMRequest
from app.processing.dispatcher import DocumentDispatcher

_MAX_CONTEXT_CHARS = 24000

_REVISION_SHEET_SYSTEM_PROMPT = (
    "You are an expert academic study assistant. "
    "Create a clear, high-yield Revision Sheet in clean Markdown from the provided course/document notes. "
    "Structure it with:\n"
    "1. **Core Concepts & Takeaways** (concise bullet points)\n"
    "2. **Key Definitions & Terms**\n"
    "3. **Important Formulas / Rules / Frameworks** (if applicable)\n"
    "4. **Quick-Check Summary** (high-probability exam points & common pitfalls)\n"
    "Stay strictly grounded in the provided material. Do not invent facts."
)


class StudyOutputService:
    """Generates and persists study outputs from uploaded documents."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def generate_revision_sheet(
        self,
        *,
        user_id: UUID,
        course_id: Optional[UUID] = None,
        document_id: Optional[UUID] = None,
        title: Optional[str] = None,
    ) -> StudyOutput:
        """Generate a revision sheet from the user's uploaded notes."""
        doc_stmt = select(Document).where(Document.owner_id == user_id)
        if document_id is not None:
            doc_stmt = doc_stmt.where(Document.id == document_id)
        elif course_id is not None:
            doc_stmt = doc_stmt.where(Document.course_id == course_id)

        docs = (await self._session.execute(doc_stmt)).scalars().all()
        if not docs:
            raise ValueError("No uploaded documents found for the selected scope.")

        doc_ids = [d.id for d in docs]
        chunk_stmt = (
            select(DocumentChunk)
            .where(DocumentChunk.document_id.in_(doc_ids))
            .order_by(DocumentChunk.document_id, DocumentChunk.chunk_index)
        )
        chunks = (await self._session.execute(chunk_stmt)).scalars().all()

        context_parts: List[str] = []
        total_chars = 0
        doc_names = {d.id: (d.original_filename or d.filename) for d in docs}
        for chunk in chunks:
            snippet = f"[{doc_names.get(chunk.document_id, 'Note')}]\n{chunk.content}\n"
            if total_chars + len(snippet) > _MAX_CONTEXT_CHARS:
                break
            context_parts.append(snippet)
            total_chars += len(snippet)

        if not context_parts:
            dispatcher = DocumentDispatcher()
            for doc in docs:
                file_path = Path(doc.storage_path)
                if not file_path.is_absolute():
                    file_path = Path(settings.STORAGE_ROOT) / file_path
                if not file_path.exists():
                    continue
                try:
                    extracted = dispatcher.dispatch(file_path, doc.file_type)
                    if extracted and extracted.text:
                        snippet = f"[{doc_names.get(doc.id, 'Note')}]\n{extracted.text}\n"
                        remaining = _MAX_CONTEXT_CHARS - total_chars
                        if remaining <= 0:
                            break
                        context_parts.append(snippet[:remaining])
                        total_chars += min(len(snippet), remaining)
                except Exception:
                    continue

        if not context_parts:
            raise ValueError(
                "No readable text found in the uploaded documents."
            )

        context_text = "\n---\n".join(context_parts)
        resolved_title = title or (
            f"Revision Sheet: {docs[0].original_filename or docs[0].filename}"
            if document_id is not None
            else "Course Revision Sheet"
        )

        llm = get_llm_provider()
        response = await llm.generate(
            LLMRequest(
                messages=[
                    LLMMessage(role="system", content=_REVISION_SHEET_SYSTEM_PROMPT),
                    LLMMessage(
                        role="user",
                        content=f"Generate a Revision Sheet titled '{resolved_title}' from these notes:\n\n{context_text}",
                    ),
                ],
                temperature=0.3,
                max_output_tokens=2048,
            )
        )

        output = StudyOutput(
            user_id=user_id,
            course_id=course_id,
            document_id=document_id,
            output_type="revision_sheet",
            title=resolved_title,
            content=response.text,
        )
        self._session.add(output)
        await self._session.flush()
        await self._session.refresh(output)
        return output

    async def list_outputs(
        self,
        *,
        user_id: UUID,
        course_id: Optional[UUID] = None,
        document_id: Optional[UUID] = None,
    ) -> List[StudyOutput]:
        """List saved study outputs for a user."""
        stmt = (
            select(StudyOutput)
            .where(StudyOutput.user_id == user_id)
            .order_by(desc(StudyOutput.created_at))
        )
        if course_id is not None:
            stmt = stmt.where(StudyOutput.course_id == course_id)
        if document_id is not None:
            stmt = stmt.where(StudyOutput.document_id == document_id)
        return list((await self._session.execute(stmt)).scalars().all())

    async def delete_output(self, *, user_id: UUID, output_id: UUID) -> bool:
        """Delete a study output owned by the user."""
        stmt = select(StudyOutput).where(
            StudyOutput.id == output_id,
            StudyOutput.user_id == user_id,
        )
        output = (await self._session.execute(stmt)).scalar_one_or_none()
        if output is None:
            return False
        await self._session.delete(output)
        await self._session.flush()
        return True
