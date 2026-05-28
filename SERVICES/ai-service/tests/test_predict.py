# tests/test_predict.py
# Pytest test suite for the Smart City AI microservice.
# All tests mock the Gemini classify_complaint function so NO real API calls
# are made — tests run offline without a valid GEMINI_API_KEY.

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.schemas import PredictResponse

client = TestClient(app)

# ── Helper: build a mock PredictResponse ───────────────────────────────────────

def _mock_response(
    category: str,
    priority: str = "High",
    confidence: float = 0.95,
    reasoning: str = "Test classification",
) -> PredictResponse:
    return PredictResponse(
        category=category,  # type: ignore[arg-type]
        priority=priority,  # type: ignore[arg-type]
        confidence=confidence,
        reasoning=reasoning,
    )


# ── Tests ──────────────────────────────────────────────────────────────────────

def test_health():
    """GET /health should return 200 with correct service metadata."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["model"] == "gemini-1.5-flash"
    assert data["service"] == "smart-city-ai"
    assert data["version"] == "1.0.0"


def test_predict_road():
    """POST /predict with a road complaint should return category=Road."""
    mock_result = _mock_response("Road", reasoning="Road damage reported")
    with patch("app.routers.predict.classify_complaint", return_value=mock_result):
        response = client.post(
            "/predict",
            json={"title": "Pothole on main street", "description": "Large pothole near the school."},
        )
    assert response.status_code == 200
    assert response.json()["category"] == "Road"


def test_predict_water():
    """POST /predict with a water complaint should return category=Water."""
    mock_result = _mock_response("Water", reasoning="Pipe burst causing water loss")
    with patch("app.routers.predict.classify_complaint", return_value=mock_result):
        response = client.post(
            "/predict",
            json={"title": "Burst pipe", "description": "Water gushing out from underground pipe on Gandhi Road."},
        )
    assert response.status_code == 200
    assert response.json()["category"] == "Water"


def test_predict_electricity():
    """POST /predict with an electricity complaint should return category=Electricity."""
    mock_result = _mock_response("Electricity", reasoning="Street light outage reported")
    with patch("app.routers.predict.classify_complaint", return_value=mock_result):
        response = client.post(
            "/predict",
            json={"title": "Street light not working", "description": "The street light near park has been off for 3 days."},
        )
    assert response.status_code == 200
    assert response.json()["category"] == "Electricity"


def test_predict_sanitation():
    """POST /predict with a sanitation complaint should return category=Sanitation."""
    mock_result = _mock_response("Sanitation", reasoning="Sanitation overflowing in public area")
    with patch("app.routers.predict.classify_complaint", return_value=mock_result):
        response = client.post(
            "/predict",
            json={"title": "Overflowing dustbin", "description": "Dustbin at the bus stop has not been cleared for a week."},
        )
    assert response.status_code == 200
    assert response.json()["category"] == "Sanitation"


def test_response_has_all_fields():
    """Response must contain all required fields with correct types."""
    mock_result = _mock_response("Road", priority="Medium", confidence=0.88, reasoning="Test")
    with patch("app.routers.predict.classify_complaint", return_value=mock_result):
        response = client.post(
            "/predict",
            json={"title": "Cracked footpath", "description": "Footpath near mall is cracked and dangerous."},
        )
    assert response.status_code == 200
    data = response.json()
    assert "category" in data
    assert "priority" in data
    assert "confidence" in data
    assert "reasoning" in data
    assert 0.0 <= data["confidence"] <= 1.0


def test_empty_input_returns_400():
    """POST /predict with both empty title and description should return HTTP 400."""
    response = client.post(
        "/predict",
        json={"title": "", "description": ""},
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "title or description is required"
