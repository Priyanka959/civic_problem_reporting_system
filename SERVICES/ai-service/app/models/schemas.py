# app/models/schemas.py
# Pydantic v2 data models for the Smart City AI microservice.
# Covers single prediction, batch prediction, stats, and error shapes.

from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


# ── Shared type aliases ────────────────────────────────────────────────────────
CategoryType = Literal["Road", "Water", "Electricity", "Sanitation", "Noise", "Illegal Construction", "Stray Animals", "Parks", "Other"]
PriorityType = Literal["Low", "Medium", "High", "Critical"]


# ── Single prediction ──────────────────────────────────────────────────────────
class PredictRequest(BaseModel):
    """Request body sent by the Node.js backend after a citizen submits a complaint."""
    title: str
    description: str


class PredictResponse(BaseModel):
    """
    Response returned to the Node.js backend with Gemini's classification results.
    All fields are strictly typed and validated by Pydantic v2.
    """
    category: CategoryType
    priority: PriorityType
    confidence: float
    reasoning: str

    @field_validator("confidence")
    @classmethod
    def clamp_confidence(cls, v: float) -> float:
        """Ensure confidence is always within [0.0, 1.0]."""
        return max(0.0, min(1.0, v))


# ── Batch prediction ───────────────────────────────────────────────────────────
class BatchPredictRequest(BaseModel):
    """
    Up to 10 complaints submitted in one call.
    The Node.js backend can use this to bulk-classify a backlog of complaints.
    """
    complaints: list[PredictRequest] = Field(..., min_length=1, max_length=10)


class BatchPredictItem(BaseModel):
    """Result for a single complaint within a batch response."""
    index: int                          # 0-based position in the original list
    title: str                          # echoed back for easy client-side matching
    result: Optional[PredictResponse]   # None if this individual item failed
    error: Optional[str] = None         # populated only when result is None


class BatchPredictResponse(BaseModel):
    """Full batch response wrapping all individual results plus summary stats."""
    total: int
    succeeded: int
    failed: int
    items: list[BatchPredictItem]


# ── Service statistics ─────────────────────────────────────────────────────────
class StatsResponse(BaseModel):
    """
    Lightweight in-process counters exposed at GET /stats.
    Resets on every service restart — use an external metrics store for persistence.
    """
    total_requests: int
    successful_classifications: int
    failed_classifications: int
    fallback_responses: int
    uptime_seconds: float
