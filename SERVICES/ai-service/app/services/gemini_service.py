# app/services/gemini_service.py
# Core AI classification service using Google Gemini API (gemini-1.5-flash).
# Receives a complaint title + description, sends a structured prompt to Gemini,
# parses the JSON response, and returns a validated PredictResponse object.
# Initialized at module level for performance — not per request.

import json
import logging
import os

import google.generativeai as genai
from dotenv import load_dotenv
from fastapi import HTTPException

from app.models.schemas import PredictResponse
from app.services import stats_service

load_dotenv()

logger = logging.getLogger(__name__)

# ── Constants ──────────────────────────────────────────────────────────────────
ALLOWED_CATEGORIES = {"Road", "Water", "Electricity", "Sanitation", "Noise", "Illegal Construction", "Stray Animals", "Parks", "Other"}
ALLOWED_PRIORITIES = {"Low", "Medium", "High", "Critical"}
MODEL_NAME = "gemini-2.5-flash"

FALLBACK_RESPONSE = PredictResponse(
    category="Other",
    priority="Medium",
    confidence=0.0,
    reasoning="Classification failed — fallback response returned.",
)

# ── Gemini initialization ──────────────────────────────────────────────────────
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    _model = genai.GenerativeModel(MODEL_NAME)
else:
    _model = None  # Will raise a 500 at call time

# ── Prompt template ────────────────────────────────────────────────────────────
PROMPT_TEMPLATE = """You are an AI assistant for a Smart City Issue Reporting System.
Analyze the following civic complaint and classify it.

Complaint Title: {title}
Complaint Description: {description}

You must respond in VALID JSON only. No extra text, no markdown, no code blocks.
Respond with exactly this structure:
{{
  "category": "<one of: Road, Water, Electricity, Sanitation, Noise, Illegal Construction, Stray Animals, Parks, Other>",
  "priority": "<one of: Low, Medium, High, Critical>",
  "confidence": <float between 0.0 and 1.0>,
  "reasoning": "<one sentence explaining your classification>"
}}

Category definitions:
- Road: potholes, damaged roads, footpaths, dividers, road signs
- Water: pipe leaks, water supply issues, drainage, flooding
- Electricity: street lights, transformers, power cuts, electrical hazards
- Sanitation: waste collection, dustbins, littering, garbage, sanitation
- Noise: noise pollution, loud music, construction noise
- Illegal Construction: unauthorized building, encroaching, zoning violations
- Stray Animals: dogs, cattle on streets, animal nuisance
- Parks: park maintenance, broken swings, dead trees
- Other: any other civic issue

Priority definitions:
- Critical: immediate danger to life or property, requires same-day action
- High: major disruption affecting many people, requires action within 24 hours
- Medium: moderate issue affecting daily life, requires action within a week
- Low: minor inconvenience, can be scheduled for routine maintenance"""


# ── Main classification function ───────────────────────────────────────────────
def classify_complaint(title: str, description: str) -> PredictResponse:
    """
    Classify a civic complaint using Gemini and return a structured PredictResponse.

    Args:
        title: The complaint title submitted by the citizen.
        description: The full complaint description.

    Returns:
        PredictResponse with category, priority, confidence, and reasoning.

    Raises:
        HTTPException 500: If GEMINI_API_KEY is not set.
        HTTPException 503: If the Gemini API call fails due to a network/API error.
    """
    stats_service.increment("total_requests")

    # Guard: API key must be configured
    if not GEMINI_API_KEY or _model is None:
        logger.error("GEMINI_API_KEY is not set in environment variables.")
        stats_service.increment("failed_classifications")
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY not configured",
        )

    prompt = PROMPT_TEMPLATE.format(title=title, description=description)

    # Call Gemini
    try:
        response = _model.generate_content(prompt)
        raw_text: str = response.text
    except Exception as exc:
        logger.error("Gemini API call failed: %s", exc)
        stats_service.increment("failed_classifications")
        raise HTTPException(
            status_code=503,
            detail="AI service temporarily unavailable",
        ) from exc

    # Clean markdown fences if Gemini wraps in ```json ... ```
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        lines = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(lines).strip()

    # Parse JSON
    try:
        data: dict = json.loads(cleaned)
    except json.JSONDecodeError:
        logger.error("Failed to parse Gemini JSON response. Raw text: %s", raw_text)
        stats_service.increment("failed_classifications")
        stats_service.increment("fallback_responses")
        return FALLBACK_RESPONSE

    # Validate and sanitize fields
    try:
        category = data.get("category", "Other")
        if category not in ALLOWED_CATEGORIES:
            logger.warning("Invalid category '%s' from Gemini — defaulting to Other.", category)
            category = "Other"

        priority = data.get("priority", "Medium")
        if priority not in ALLOWED_PRIORITIES:
            logger.warning("Invalid priority '%s' from Gemini — defaulting to Medium.", priority)
            priority = "Medium"

        raw_confidence = data.get("confidence", 0.0)
        confidence = float(max(0.0, min(1.0, raw_confidence)))

        reasoning = str(data.get("reasoning", "No reasoning provided."))

        stats_service.increment("successful_classifications")
        return PredictResponse(
            category=category,  # type: ignore[arg-type]
            priority=priority,  # type: ignore[arg-type]
            confidence=confidence,
            reasoning=reasoning,
        )

    except Exception as exc:
        logger.error("Unexpected error building PredictResponse: %s", exc)
        stats_service.increment("failed_classifications")
        stats_service.increment("fallback_responses")
        return FALLBACK_RESPONSE
