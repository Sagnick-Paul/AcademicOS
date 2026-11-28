from typing import TypeVar, Generic, Optional
from pydantic import BaseModel

T = TypeVar("T")

class Metric(BaseModel, Generic[T]):
    """
    A generic metric that explicitly tracks whether the feature
    providing the value is currently available in the system.
    """
    value: Optional[T] = None
    is_available: bool = False

class DashboardSummaryResponse(BaseModel):
    """
    Consolidated response for the Dashboard summary.
    Ensures the frontend can distinguish between 'Zero' and 'Unavailable'.
    """
    courses_count: Metric[int]
    docs_count: Metric[int]
    pending_tasks_count: Metric[int]
    academic_progress: Metric[float]
    analytics_available: bool
