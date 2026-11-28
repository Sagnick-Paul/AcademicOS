"""Version 1 API surface.

The :data:`api_router` is the single object that ``app.main`` mounts
under ``settings.API_V1_PREFIX``. Individual endpoint modules attach
themselves to it; this package itself does not import them so that
``import app.api.v1`` is side-effect free.
"""
from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    chat,
    courses,
    dashboard,
    documents,
    search,
    study_outputs,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(courses.router, prefix="/courses", tags=["Courses"])
api_router.include_router(documents.router, prefix="/documents", tags=["Documents"])
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])
api_router.include_router(search.router, prefix="/search", tags=["Search"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])
api_router.include_router(
    study_outputs.router, prefix="/study-outputs", tags=["Study Outputs"]
)
