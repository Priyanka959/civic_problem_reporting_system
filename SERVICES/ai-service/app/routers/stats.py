# app/routers/stats.py
# Statistics endpoint for the Smart City AI microservice.
# Exposes in-process counters so the Node.js backend (or an ops dashboard)
# can monitor classification success/failure rates and service uptime.

from fastapi import APIRouter

from app.models.schemas import StatsResponse
from app.services import stats_service

router = APIRouter()


@router.get("", response_model=StatsResponse)
async def get_stats() -> StatsResponse:
    """
    Return live in-process service statistics.

    Counters reset on every service restart. For persistent metrics,
    forward these values to Prometheus / Datadog from the Node.js backend.
    """
    data = stats_service.get_stats()
    return StatsResponse(**data)
