from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from typing import List, Optional, Sequence, Literal
from uuid import UUID

# pyrefly: ignore [missing-import]
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.core.config import settings
from app.db.models.chat import ChatMessage, ChatMessageSource, ChatSession
from app.db.models.document import Document
from app.db.models.enums import ChatRole
from app.db.models.user import User
from app.db.repositories.chat_repository import (
    ChatMessageRepository,
    ChatMessageSourceRepository,
    ChatSessionRepository,
)
from app.db.repositories.course_repository import CourseRepository
from app.db.repositories.document_repository import DocumentRepository
from app.llm.exceptions import LLMError
from app.rag.context_builder import HistoryTurn
from app.rag.exceptions import NoRelevantContextError
from app.schemas.chat import ChatSource, RAGAnswer
from app.services.chat_exceptions import (
    ChatMessageEmptyError,
    ChatSessionNotFoundError,
)
from app.services.exceptions import CourseNotFoundError

logger = logging.getLogger(__name__)


class ChatContext(BaseModel):
    """Request-scoped grounding context for the AI Tutor."""
    type: Literal["global", "course", "document"] = "global"
    id: Optional[UUID] = None


_NO_CONTEXT_ANSWER = (
    "I cannot answer this based on the provided documents."
)


@dataclass
class ChatTurnResult:
    """The result of a single :meth:`ChatService.send_message` call."""

    user_message: ChatMessage
    assistant_message: ChatMessage
    sources: List[ChatSource]
    rag_answer: RAGAnswer


class ChatService:
    """Global Conversational RAG orchestration.

    The service handles unified chat sessions and context-aware RAG.
    It uses a failure-tolerant persistence strategy to ensure answers are saved
    even if citations fail.
    """

    def __init__(
        self,
        session: AsyncSession,
        rag_service: RAGService,
        *,
        session_repo: Optional[ChatSessionRepository] = None,
        message_repo: Optional[ChatMessageRepository] = None,
        source_repo: Optional[ChatMessageSourceRepository] = None,
        document_repo: Optional[DocumentRepository] = None,
        course_repo: Optional[CourseRepository] = None,
    ) -> None:
        self.session = session
        self.rag_service = rag_service
        self.session_repo = session_repo or ChatSessionRepository(session)
        self.message_repo = message_repo or ChatMessageRepository(session)
        self.source_repo = source_repo or ChatMessageSourceRepository(session)
        self.document_repo = document_repo or DocumentRepository(session)
        self.course_repo = course_repo or CourseRepository(session)

    async def create_session(
        self,
        *,
        owner: User,
        title: Optional[str] = None,
        initial_query: Optional[str] = None,
    ) -> ChatSession:
        """Create a new global chat session for ``owner``."""
        if initial_query is not None and not initial_query.strip():
            raise ChatMessageEmptyError()

        derived_title = title
        if derived_title is None or derived_title == "New chat":
            if initial_query is not None:
                derived_title = self._derive_title(initial_query)
            else:
                derived_title = "New chat"
        if derived_title is None:
            derived_title = "New chat"

        session = ChatSession(
            user_id=owner.id,
            title=derived_title,
        )
        session = await self.session_repo.create(session)
        await self.session.commit()

        if initial_query is not None:
            msg = ChatMessage(
                session_id=session.id,
                role=ChatRole.USER,
                content=initial_query.strip(),
            )
            await self.message_repo.create(msg)
            await self.session.commit()

        logger.info(
            "chat.session.created id=%s user=%s",
            session.id, owner.id,
        )
        return session

    async def list_user_sessions(
        self,
        *,
        owner_id: UUID,
        skip: int = 0,
        limit: int = 100,
    ) -> Sequence[ChatSession]:
        """List all global sessions owned by ``owner_id``, newest first."""
        return await self.session_repo.list_for_user(
            owner_id, skip=skip, limit=limit,
        )

    async def update_session(
        self,
        *,
        session_id: UUID,
        owner_id: UUID,
        title: Optional[str] = None,
    ) -> ChatSession:
        """Update a session's title. Owner-only."""
        sess = await self.get_session_for_user(
            session_id=session_id, owner_id=owner_id,
        )

        updates: dict[str, object] = {}
        if title is not None:
            updates["title"] = title

        if not updates:
            return sess
        sess = await self.session_repo.update(sess, updates)
        await self.session.commit()
        return sess

    async def get_session_for_user(
        self,
        *,
        session_id: UUID,
        owner_id: UUID,
    ) -> ChatSession:
        sess = await self.session_repo.get_by_id(session_id)
        if sess is None or sess.user_id != owner_id:
            raise ChatSessionNotFoundError(session_id)
        return sess

    async def delete_session(
        self,
        *,
        session_id: UUID,
        owner_id: UUID,
    ) -> None:
        sess = await self.get_session_for_user(
            session_id=session_id, owner_id=owner_id,
        )
        await self.session_repo.delete(sess)
        await self.session.commit()

    async def get_session_with_messages(
        self,
        *,
        session_id: UUID,
        owner_id: UUID,
    ) -> ChatSession:
        sess = await self.get_session_for_user(
            session_id=session_id, owner_id=owner_id,
        )
        messages = list(await self.message_repo.list_for_session(sess.id))
        sess.messages = messages  # type: ignore[assignment]
        return sess

    async def send_message(
        self,
        *,
        session_id: UUID,
        owner_id: UUID,
        query: str,
        context: ChatContext,
        mode: str = "semantic",
        top_k: int = 5,
        score_threshold: Optional[float] = None,
        temperature: float = 0.2,
        max_output_tokens: int = 1024,
    ) -> ChatTurnResult:
        """
        Unified Global Chat Message flow with Failure-Tolerant Persistence.
        """
        if not query or not query.strip():
            raise ChatMessageEmptyError()

        # 1. Validate session ownership
        sess = await self.get_session_for_user(
            session_id=session_id, owner_id=owner_id,
        )

        # 2. Validate Context Ownership
        # Ensure user owns the course/document they are trying to ground against
        if context.type == "course" and context.id:
            await self._assert_course_owned_by(context.id, owner_id)
        elif context.type == "document" and context.id:
            await self._authorize_document(context.id, owner_id)
        elif context.type != "global":
             raise ValueError(f"Invalid context type: {context.type}")

        # 3. Create User Message
        user_msg = ChatMessage(
            session_id=sess.id,
            role=ChatRole.USER,
            content=query.strip(),
        )
        await self.message_repo.create(user_msg)

        # 4. Load history and call RAG
        history = await self._load_history(sess.id)

        try:
            doc_id = context.id if context.type == "document" else None
            course_id = context.id if context.type == "course" else None

            rag_answer = await self.rag_service.answer_question(
                query=query,
                owner_id=owner_id,
                context=context,
                document_id=doc_id,
                course_id=course_id,
                mode=mode,
                top_k=top_k,
                score_threshold=score_threshold,
                temperature=temperature,
                max_output_tokens=max_output_tokens,
                conversation_history=history,
            )
            assistant_text = rag_answer.answer
            rag_sources: List[ChatSource] = list(rag_answer.sources)
        except NoRelevantContextError:
            assistant_text = _NO_CONTEXT_ANSWER
            rag_sources = []
        except LLMError:
            await self.session.rollback()
            raise

        # 5. Save Assistant Message and commit turn
        assistant_msg = ChatMessage(
            session_id=sess.id,
            role=ChatRole.ASSISTANT,
            content=assistant_text,
        )
        try:
            await self.message_repo.create(assistant_msg)
            await self.session.commit()
        except Exception as e:
            await self.session.rollback()
            logger.error("[GLOBAL CHAT] CRITICAL: failed to save assistant message: %s", e, exc_info=True)
            raise

        # 6. Best-Effort Citation Persistence (Nested Transaction)
        if rag_sources:
            source_rows: List[ChatMessageSource] = []
            for src in rag_sources:
                if src.document_id is None:
                    continue
                # verify ownership again for safety
                if not await self._user_owns_document(src.document_id, owner_id):
                    continue
                source_rows.append(
                    ChatMessageSource(
                        message_id=assistant_msg.id,
                        document_id=src.document_id,
                        chunk_id=src.chunk_id,
                        position=src.index,
                        page_number=src.page_number,
                        score=src.score,
                        snippet=src.snippet,
                    )
                )

            if source_rows:
                try:
                    await self.source_repo.create_many(source_rows)
                    await self.session.commit()
                except Exception as e:
                    await self.session.rollback()
                    logger.error("[GLOBAL CHAT] Citation persistence failed: %s", e, exc_info=True)

        # 7. Bump session updated_at
        try:
            await self.session_repo.update(sess, {"title": sess.title})
            await self.session.commit()
        except Exception as e:
            logger.error("[GLOBAL CHAT] session update failed: %s", e, exc_info=True)

        model_name = rag_answer.model if 'rag_answer' in locals() and hasattr(rag_answer, "model") else "(no-model)"

        return ChatTurnResult(
            user_message=user_msg,
            assistant_message=assistant_msg,
            sources=rag_sources,
            rag_answer=RAGAnswer(
                answer=assistant_text,
                sources=rag_sources,
                model=model_name,
                prompt_tokens=getattr(rag_answer, "prompt_tokens", None) if 'rag_answer' in locals() else None,
                completion_tokens=getattr(rag_answer, "completion_tokens", None) if 'rag_answer' in locals() else None,
                retrieval_mode=mode,
            ),
        )

    async def _load_history(
        self,
        session_id: UUID,
    ) -> List[HistoryTurn]:
        limit = settings.CHAT_HISTORY_MESSAGE_LIMIT
        per_msg_chars = settings.CHAT_HISTORY_MESSAGE_CHAR_LIMIT
        total_chars = settings.CHAT_HISTORY_TOTAL_CHAR_LIMIT

        rows = await self.message_repo.list_recent_for_session(
            session_id, limit=limit,
        )

        prepared: List[HistoryTurn] = []
        for row in rows:
            content = (row.content or "").strip()
            if not content:
                continue
            if len(content) > per_msg_chars:
                content = content[: per_msg_chars - 3].rstrip() + "..."

            role_str = row.role.value if hasattr(row.role, "value") else str(row.role)
            prepared.append(HistoryTurn(role=role_str, content=content))

        while prepared and sum(len(t.content) for t in prepared) > total_chars:
            prepared.pop(0)

        return prepared

    async def _assert_course_owned_by(
        self,
        course_id: UUID,
        owner_id: UUID,
    ) -> None:
        course = await self.course_repo.get_for_owner(
            course_id, owner_id=owner_id
        )
        if course is None:
            raise CourseNotFoundError(course_id)

    async def _authorize_document(
        self,
        document_id: UUID,
        owner_id: UUID,
    ) -> Document:
        from app.services.exceptions import DocumentNotFoundError
        doc = await self.document_repo.get_by_id(document_id)
        if doc is None or doc.owner_id != owner_id:
            raise DocumentNotFoundError(document_id)
        return doc

    async def _user_owns_document(
        self,
        document_id: UUID,
        owner_id: UUID,
    ) -> bool:
        doc = await self.document_repo.get_by_id(document_id)
        return doc is not None and doc.owner_id == owner_id

    @staticmethod
    def _derive_title(query: str) -> str:
        words = re.findall(r"[A-Za-z0-9']+", query)
        if not words:
            return "New chat"
        head = " ".join(w.capitalize() for w in words[:8])
        return head[:255] or "New chat"

__all__ = ["ChatService", "ChatTurnResult", "ChatContext"]
