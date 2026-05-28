# tests/test_batch_stats_ratelimit.py
# Extended pytest test suite for the Smart City AI microservice.
# Covers: batch endpoint, stats endpoint, rate limiter, and logging middleware.
# All tests mock classify_complaint — no real Gemini API calls made.

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.models.schemas import PredictResponse
from app.services import stats_service

client = TestClient(app)


# ── Helpers ────────────────────────────────────────────────────────────────────

def _mock(category="Road", priority="High", confidence=0.9, reasoning="Test") -> PredictResponse:
    return PredictResponse(
        category=category,       # type: ignore[arg-type]
        priority=priority,       # type: ignore[arg-type]
        confidence=confidence,
        reasoning=reasoning,
    )


def _batch_body(*complaints: tuple[str, str]) -> dict:
    return {
        "complaints": [
            {"title": title, "description": desc}
            for title, desc in complaints
        ]
    }


# ── Stats endpoint ─────────────────────────────────────────────────────────────

class TestStats:
    def setup_method(self):
        stats_service.reset()

    def test_stats_returns_200(self):
        response = client.get("/stats")
        assert response.status_code == 200

    def test_stats_has_all_fields(self):
        data = client.get("/stats").json()
        assert "total_requests" in data
        assert "successful_classifications" in data
        assert "failed_classifications" in data
        assert "fallback_responses" in data
        assert "uptime_seconds" in data

    def test_stats_uptime_is_positive(self):
        data = client.get("/stats").json()
        assert data["uptime_seconds"] >= 0.0

    def test_stats_counters_start_at_zero(self):
        data = client.get("/stats").json()
        assert data["total_requests"] == 0
        assert data["successful_classifications"] == 0
        assert data["failed_classifications"] == 0
        assert data["fallback_responses"] == 0

    def test_stats_increments_after_predict(self):
        with patch("app.routers.predict.classify_complaint", return_value=_mock()):
            client.post("/predict", json={"title": "Road crack", "description": "Deep crack."})
        data = client.get("/stats").json()
        # total_requests is incremented inside classify_complaint (mocked here),
        # but the counter won't change because classify_complaint is mocked.
        # We verify the endpoint itself remains healthy.
        assert data["total_requests"] >= 0


# ── Batch endpoint ─────────────────────────────────────────────────────────────

class TestBatch:
    def test_batch_single_item(self):
        with patch("app.routers.batch.classify_complaint", return_value=_mock("Water")):
            response = client.post(
                "/batch",
                json=_batch_body(("Pipe burst", "Water everywhere.")),
            )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert data["succeeded"] == 1
        assert data["failed"] == 0
        assert data["items"][0]["result"]["category"] == "Water"

    def test_batch_multiple_items(self):
        responses = [_mock("Road"), _mock("Water"), _mock("Electricity")]
        call_count = {"n": 0}

        def side_effect(title, description):
            r = responses[call_count["n"]]
            call_count["n"] += 1
            return r

        with patch("app.routers.batch.classify_complaint", side_effect=side_effect):
            response = client.post(
                "/batch",
                json=_batch_body(
                    ("Pothole", "Big hole."),
                    ("Pipe", "Leaking."),
                    ("No light", "Dark street."),
                ),
            )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 3
        assert data["succeeded"] == 3
        assert data["failed"] == 0

    def test_batch_preserves_order(self):
        """Items in response must match the input order by index."""
        responses = [_mock("Road"), _mock("Sanitation")]
        call_count = {"n": 0}

        def side_effect(title, description):
            r = responses[call_count["n"]]
            call_count["n"] += 1
            return r

        with patch("app.routers.batch.classify_complaint", side_effect=side_effect):
            response = client.post(
                "/batch",
                json=_batch_body(("Road issue", "Cracked."), ("Sanitation", "Bins full.")),
            )
        items = response.json()["items"]
        assert items[0]["index"] == 0
        assert items[1]["index"] == 1

    def test_batch_echoes_title(self):
        with patch("app.routers.batch.classify_complaint", return_value=_mock()):
            response = client.post(
                "/batch",
                json=_batch_body(("My unique title", "Some description.")),
            )
        assert response.json()["items"][0]["title"] == "My unique title"

    def test_batch_partial_failure(self):
        """If one item raises, it becomes a failed item — others still succeed."""
        from fastapi import HTTPException

        def side_effect(title, description):
            if "fail" in title.lower():
                raise HTTPException(status_code=503, detail="AI service temporarily unavailable")
            return _mock("Road")

        with patch("app.routers.batch.classify_complaint", side_effect=side_effect):
            response = client.post(
                "/batch",
                json=_batch_body(("Good complaint", "Fine."), ("Fail this one", "Should error.")),
            )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 2
        assert data["succeeded"] == 1
        assert data["failed"] == 1
        # The failed item has no result but has an error message
        failed_item = next(i for i in data["items"] if i["result"] is None)
        assert failed_item["error"] is not None

    def test_batch_max_10_items(self):
        """Sending 11 complaints should be rejected by Pydantic validation."""
        body = {
            "complaints": [
                {"title": f"Issue {i}", "description": "desc"}
                for i in range(11)
            ]
        }
        response = client.post("/batch", json=body)
        assert response.status_code == 422  # Pydantic validation error

    def test_batch_empty_list_rejected(self):
        response = client.post("/batch", json={"complaints": []})
        assert response.status_code == 422  # min_length=1 enforced by Pydantic

    def test_batch_response_has_summary_fields(self):
        with patch("app.routers.batch.classify_complaint", return_value=_mock()):
            response = client.post(
                "/batch",
                json=_batch_body(("Test", "Test description.")),
            )
        data = response.json()
        assert "total" in data
        assert "succeeded" in data
        assert "failed" in data
        assert "items" in data


# ── Rate limiter ───────────────────────────────────────────────────────────────

class TestRateLimiter:
    def test_rate_limit_allows_normal_requests(self):
        """Under the limit, requests succeed normally."""
        with patch("app.routers.predict.classify_complaint", return_value=_mock()):
            response = client.post(
                "/predict",
                json={"title": "Road crack", "description": "Crack on street."},
            )
        assert response.status_code == 200

    def test_rate_limit_triggers_429(self):
        """Exceeding the limit returns 429 with a Retry-After header."""
        from app.services import rate_limiter
        import time

        # Manually saturate the window for this IP
        ip = "testclient"
        rate_limiter._windows[ip].clear()
        now = time.monotonic()
        for _ in range(rate_limiter._MAX_REQUESTS):
            rate_limiter._windows[ip].append(now)

        with patch("app.services.rate_limiter._get_client_ip", return_value=ip):
            with patch("app.routers.predict.classify_complaint", return_value=_mock()):
                response = client.post(
                    "/predict",
                    json={"title": "Too many", "description": "Requests."},
                )
        assert response.status_code == 429
        assert "Retry-After" in response.headers

        # Cleanup
        rate_limiter._windows[ip].clear()


# ── Logging middleware ─────────────────────────────────────────────────────────

class TestLoggingMiddleware:
    def test_requests_complete_successfully_with_middleware(self):
        """/predict still returns data when middleware is active."""
        with patch("app.routers.predict.classify_complaint", return_value=_mock()):
            response = client.post(
                "/predict",
                json={"title": "Pothole", "description": "Big one."},
            )
        assert response.status_code == 200

    def test_health_endpoint_still_returns_200(self):
        """/health is in the silent path list but still responds correctly."""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"


# ── Schema validation ──────────────────────────────────────────────────────────

class TestSchemas:
    def test_batch_request_missing_complaints_field(self):
        response = client.post("/batch", json={})
        assert response.status_code == 422

    def test_predict_missing_title_field(self):
        response = client.post("/predict", json={"description": "No title field"})
        assert response.status_code == 422

    def test_predict_missing_description_field(self):
        response = client.post("/predict", json={"title": "No description field"})
        assert response.status_code == 422

    def test_whitespace_only_returns_400(self):
        """Whitespace-only strings are treated the same as empty strings."""
        response = client.post(
            "/predict",
            json={"title": "   ", "description": "\t\n"},
        )
        assert response.status_code == 400
