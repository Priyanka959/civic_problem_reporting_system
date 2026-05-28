# app/services/stats_service.py
# Lightweight in-process statistics tracker for the Smart City AI microservice.
# All counters live in memory — they reset on service restart.
# The Node.js backend (or an ops team) can poll GET /stats for live diagnostics.

import time

_start_time: float = time.monotonic()

_counters: dict[str, int] = {
    "total_requests": 0,
    "successful_classifications": 0,
    "failed_classifications": 0,
    "fallback_responses": 0,
}


def increment(key: str, amount: int = 1) -> None:
    """Increment a named counter by `amount`. Silently ignores unknown keys."""
    if key in _counters:
        _counters[key] += amount


def get_stats() -> dict:
    """Return a snapshot of all counters plus current uptime in seconds."""
    return {
        **_counters,
        "uptime_seconds": round(time.monotonic() - _start_time, 2),
    }


def reset() -> None:
    """Reset all counters and restart the uptime clock. Useful in tests."""
    global _start_time
    _start_time = time.monotonic()
    for key in _counters:
        _counters[key] = 0
