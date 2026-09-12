"""Tests for Course Workspace RAG filtering (Category/Document/Course)."""
from __future__ import annotations

import pytest
from uuid import UUID, uuid4
from typing import List, Optional

from app.core.config import settings
from app.processing.embeddings import (
    BaseEmbeddingProvider,
    BaseVectorStore,
    EmbeddingVector,
)
from app.services.retrieval_service import RetrievalService
from app.schemas.search import RetrievedChunk

# ─────────────────────────────────────────────────────────────────────────────
# Mock Backends
# ─────────────────────────────────────────────────────────────────────────────

class MockEmbeddingProvider(BaseEmbeddingProvider):
    async def generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        return [[0.0] * settings.EMBEDDING_DIMENSION for _ in texts]

    async def generate_embedding(self, text: str) -> List[float]:
        return [0.0] * settings.EMBEDDING_DIMENSION

class MockVectorStore(BaseVectorStore):
    def __init__(self, vectors: List[EmbeddingVector] = None) -> None:
        self.vectors = vectors or []

    async def create_collection(self, collection_name, vector_size): pass
    async def upsert_vectors(self, collection_name, vectors): pass
    async def delete_vectors(self, collection_name, filter_dict): pass

    async def search_vectors(
        self, collection_name, query_vector, limit=10,
        filter_dict=None, score_threshold=None,
    ) -> List[EmbeddingVector]:
        # Simulate metadata filtering
        results = self.vectors
        if filter_dict:
            # owner_id is mandatory
            owner_id = filter_dict.get("owner_id")
            results = [v for v in results if v.metadata.get("owner_id") == owner_id]

            if "document_id" in filter_dict:
                doc_id = filter_dict["document_id"]
                results = [v for v in results if v.metadata.get("document_id") == doc_id]

            if "course_id" in filter_dict:
                course_id = filter_dict["course_id"]
                results = [v for v in results if v.metadata.get("course_id") == course_id]

            if "document_type" in filter_dict:
                doc_type = filter_dict["document_type"]
                results = [v for v in results if v.metadata.get("document_type") == doc_type]

        return results[:limit]

    async def keyword_search_vectors(
        self, collection_name, query_terms, limit=10, filter_dict=None,
    ) -> List[EmbeddingVector]:
        # Mirror search_vectors for simple mock
        return await self.search_vectors(collection_name, [], limit, filter_dict)

def _make_vec(
    owner_id: UUID,
    course_id: UUID,
    doc_id: UUID,
    doc_type: str,
    text: str,
) -> EmbeddingVector:
    return EmbeddingVector(
        chunk_id=str(uuid4()),
        vector=[0.0] * settings.EMBEDDING_DIMENSION,
        score=0.9,
        metadata={
            "owner_id": str(owner_id),
            "course_id": str(course_id),
            "document_id": str(doc_id),
            "document_type": doc_type,
            "page_number": 1,
            "chunk_index": 0,
            "metadata": {"text": text},
        },
    )

# ─────────────────────────────────────────────────────────────────────────────
# Tests
# ─────────────────────────────────────────────────────────────────────────────

@pytest.mark.anyio
async def test_retrieve_filter_by_category() -> None:
    """Retrieval should correctly filter by document_type."""
    owner = uuid4()
    course = uuid4()
    doc_pyq = uuid4()
    doc_note = uuid4()

    vecs = [
        _make_vec(owner, course, doc_pyq, "previous_year_question", "PYQ content"),
        _make_vec(owner, course, doc_note, "lecture_notes", "Note content"),
    ]

    svc = RetrievalService(
        embedding_provider=MockEmbeddingProvider(),
        vector_store=MockVectorStore(vectors=vecs),
    )

    # Filter for PYQs
    results_pyq = await svc.retrieve(
        query="q", owner_id=owner, document_type="previous_year_question"
    )
    assert len(results_pyq) == 1
    assert "PYQ content" in results_pyq[0].text

    # Filter for Notes
    results_note = await svc.retrieve(
        query="q", owner_id=owner, document_type="lecture_notes"
    )
    assert len(results_note) == 1
    assert "Note content" in results_note[0].text

@pytest.mark.anyio
async def test_retrieve_filter_by_course() -> None:
    """Retrieval should correctly filter by course_id."""
    owner = uuid4()
    course_a = uuid4()
    course_b = uuid4()

    vecs = [
        _make_vec(owner, course_a, uuid4(), "lecture_notes", "Course A content"),
        _make_vec(owner, course_b, uuid4(), "lecture_notes", "Course B content"),
    ]

    svc = RetrievalService(
        embedding_provider=MockEmbeddingProvider(),
        vector_store=MockVectorStore(vectors=vecs),
    )

    results = await svc.retrieve(
        query="q", owner_id=owner, course_id=course_a
    )
    assert len(results) == 1
    assert "Course A content" in results[0].text

@pytest.mark.anyio
async def test_retrieve_filter_combined() -> None:
    """Retrieval should handle combined course and category filters."""
    owner = uuid4()
    course = uuid4()

    vecs = [
        _make_vec(owner, course, uuid4(), "lecture_notes", "Match"),
        _make_vec(owner, course, uuid4(), "previous_year_question", "Wrong type"),
        _make_vec(owner, uuid4(), uuid4(), "lecture_notes", "Wrong course"),
    ]

    svc = RetrievalService(
        embedding_provider=MockEmbeddingProvider(),
        vector_store=MockVectorStore(vectors=vecs),
    )

    results = await svc.retrieve(
        query="q", owner_id=owner, course_id=course, document_type="lecture_notes"
    )
    assert len(results) == 1
    assert "Match" in results[0].text

@pytest.mark.anyio
async def test_retrieve_isolation() -> None:
    """Retrieval must never return chunks from other users, regardless of filters."""
    owner_a = uuid4()
    owner_b = uuid4()
    course = uuid4()

    vecs = [
        _make_vec(owner_a, course, uuid4(), "lecture_notes", "A content"),
        _make_vec(owner_b, course, uuid4(), "lecture_notes", "B content"),
    ]

    svc = RetrievalService(
        embedding_provider=MockEmbeddingProvider(),
        vector_store=MockVectorStore(vectors=vecs),
    )

    # User A requests, should only see A's content
    results = await svc.retrieve(
        query="q", owner_id=owner_a, course_id=course, document_type="lecture_notes"
    )
    assert len(results) == 1
    assert "A content" in results[0].text
    assert "B content" not in results[0].text
