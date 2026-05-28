# app/routers/batch.py
# Batch prediction endpoint for the Smart City AI microservice.
# Allows the Node.js backend to classify up to 10 complaints in a single call,
# which reduces HTTP overhead when processing a backlog of submissions.
# Each complaint is classified independently; one failure does NOT abort the batch.

import asyncio
import logging
from concurrent.futures import ThreadPoolExecutor

from fastapi import APIRouter, Depends, HTTPException, Request

from app.models.schemas import (
    BatchPredictItem,
    BatchPredictRequest,
    BatchPredictResponse,
    PredictResponse,
)
from app.services.gemini_service import classify_complaint
from app.services.rate_limiter import check_rate_limit

logger = logging.getLogger(__name__)
router = APIRouter()

# Thread pool for running blocking Gemini calls concurrently inside async handler
_executor = ThreadPoolExecutor(max_workers=5)


async def _classify_one(index: int, title: str, description: str) -> BatchPredictItem:
    """
    Classify a single complaint from the batch in a thread-pool worker.
    Catches all exceptions so one failure never aborts the whole batch.
    """
    loop = asyncio.get_event_loop()
    try:
        result: PredictResponse = await loop.run_in_executor(
            _executor,
            classify_complaint,
            title,
            description,
        )
        return BatchPredictItem(index=index, title=title, result=result)
    except HTTPException as exc:
        logger.warning("Batch item %d failed with HTTP %d: %s", index, exc.status_code, exc.detail)
        return BatchPredictItem(index=index, title=title, result=None, error=exc.detail)
    except Exception as exc:
        logger.error("Batch item %d failed unexpectedly: %s", index, exc)
        return BatchPredictItem(index=index, title=title, result=None, error="Classification failed")


@router.post("", response_model=BatchPredictResponse)
async def batch_predict(
    request: Request,
    body: BatchPredictRequest,
    _: None = Depends(check_rate_limit),
) -> BatchPredictResponse:
    """
    Classify up to 10 civic complaints in parallel.

    Args:
        body: BatchPredictRequest with 1–10 PredictRequest items.

    Returns:
        BatchPredictResponse with per-item results and aggregate counts.

    Raises:
        HTTPException 400: If the complaints list is empty.
        HTTPException 429: If the caller is rate-limited.
    """
    if not body.complaints:
        raise HTTPException(status_code=400, detail="complaints list must not be empty")

    # Run all classifications concurrently
    tasks = [
        _classify_one(i, c.title, c.description)
        for i, c in enumerate(body.complaints)
    ]
    items: list[BatchPredictItem] = await asyncio.gather(*tasks)

    succeeded = sum(1 for item in items if item.result is not None)
    failed = len(items) - succeeded

    return BatchPredictResponse(
        total=len(items),
        succeeded=succeeded,
        failed=failed,
        items=items,
    )
