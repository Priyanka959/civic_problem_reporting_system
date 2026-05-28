# app/routers/predict.py
# Single-complaint prediction endpoint for the Smart City AI microservice.
# Accepts a complaint title and description from the Node.js backend,
# validates input, applies rate limiting, delegates to the Gemini service,
# and returns a structured PredictResponse.

from fastapi import APIRouter, Depends, HTTPException, Request

from app.models.schemas import PredictRequest, PredictResponse
from app.services.gemini_service import classify_complaint
from app.services.rate_limiter import check_rate_limit

router = APIRouter()


@router.post("", response_model=PredictResponse)
async def predict(
    request: Request,
    body: PredictRequest,
    _: None = Depends(check_rate_limit),
) -> PredictResponse:
    """
    Classify a civic complaint using the Gemini AI model.

    Args:
        body: PredictRequest containing title and description.

    Returns:
        PredictResponse with category, priority, confidence, and reasoning.

    Raises:
        HTTPException 400: If both title and description are empty.
        HTTPException 429: If the caller exceeds the rate limit.
        HTTPException 500: If the Gemini API key is not configured.
        HTTPException 503: If the Gemini API call fails.
    """
    if not body.title.strip() and not body.description.strip():
        raise HTTPException(
            status_code=400,
            detail="title or description is required",
        )

    return classify_complaint(body.title, body.description)
