"""Application configuration via environment variables.

Centralized settings powered by pydantic-settings. Reads from the
project `.env` file. Extend with project-specific keys (database URL,
Qdrant endpoint, LLM provider keys) as the system grows.
"""
from __future__ import annotations

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration for the AcademicOS backend."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # Project metadata
    PROJECT_NAME: str = "AcademicOS"
    VERSION: str = "0.1.0"
    DESCRIPTION: str = "Backend API for AcademicOS."
    API_V1_PREFIX: str = "/api/v1"

    # Environment
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # CORS
    CORS_ORIGINS: List[str] = ["*"]

    # Database (placeholders — wire up with PostgreSQL later)
    DATABASE_URL: str = "postgresql+asyncpg://user:password@localhost:5432/academicos"

    # Embeddings configuration
    EMBEDDING_PROVIDER: str = "local"  # "local", "openai", "gemini", etc.
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    EMBEDDING_DIMENSION: int = 384

    # Qdrant vector store
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_API_KEY: str = ""
    QDRANT_COLLECTION: str = "academicos"

    # LLM configuration (Phase 2 — Step 5: RAG)
    # LLM_PROVIDER selects the active provider; supported: "gemini", "mock".
    # "mock" is forced automatically when ENVIRONMENT == "test".
    LLM_PROVIDER: str = "mistral"
    # Model identifier passed to the provider (e.g. "gemini-1.5-flash").
    LLM_MODEL: str = "ministral-3b-2512"
    # Provider keys (placeholders — set real values in your local .env).
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    MISTRAL_API_KEY: str = ""
    # Override only for testing / proxying Gemini; defaults to the public host.
    GEMINI_API_BASE: str = "https://generativelanguage.googleapis.com/v1beta"

    # OCR configuration
    OCR_ENGINE: str = "tesseract"  # "tesseract", "stub"

    # Storage
    UPLOAD_DIR: str = "app/uploads"
    MAX_UPLOAD_SIZE_MB: int = 50

    # Security
    SECRET_KEY: str = "change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Advanced retrieval (Phase 2 — Step 4)
    # Reciprocal Rank Fusion constant; larger values reduce rank-gap sensitivity.
    RRF_K: int = 60
    # Weight of min-max normalised dense score in the final rerank formula.
    RERANK_ALPHA: float = 0.7
    # Weight of min-max normalised RRF score in the final rerank formula.
    RERANK_BETA: float = 0.3
    # Multiplier applied to top_k when fetching candidates from each backend.
    CANDIDATE_MULTIPLIER: int = 3

    # Chat / conversation layer (Phase 3)
    # Maximum number of recent messages to include in the LLM prompt.
    # Bounds prompt size; older context is dropped on the floor.
    CHAT_HISTORY_MESSAGE_LIMIT: int = 10
    # Soft cap on the characters of any single historical message that
    # we forward to the LLM. Anything longer is truncated. Keeps the
    # conversation block bounded regardless of user input.
    CHAT_HISTORY_MESSAGE_CHAR_LIMIT: int = 1000
    # Cap on the rendered conversation block to defend against abuse.
    CHAT_HISTORY_TOTAL_CHAR_LIMIT: int = 6000


@lru_cache
def get_settings() -> Settings:
    """Cached settings accessor."""
    return Settings()


settings = get_settings()
