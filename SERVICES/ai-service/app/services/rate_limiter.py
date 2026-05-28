# app/services/rate_limiter.py
# Sliding-window in-memory rate limiter for the Smart City AI microservice.
# Protects the Gemini API quota by capping requests per client IP.
#
# Default limits (overridable via environment variables):
#   RATE_LIMIT_REQUESTS  — max requests per window  (default: 60)
#   RATE_LIMIT_WINDOW    — window size in seconds    (default: 60)
#
# Because this is in-process, limits are per-instance.
# For multi-instance deployments, replace with Redis-backed rate limiting.

import os
import time
from collections import defaultdict, deque

from dotenv import load_dotenv
from fastapi import HTTPException, Request

load_dotenv()

_MAX_REQUESTS: int = int(os.getenv("RATE_LIMIT_REQUESTS", "60"))
_WINDOW_SECONDS: float = float(os.getenv("RATE_LIMIT_WINDOW", "60"))

# Maps client IP → deque of request timestamps within the current window
_windows: dict[str, deque] = defaultdict(deque)


def _get_client_ip(request: Request) -> str:
    """
    Extract the real client IP, respecting X-Forwarded-For when present
    (set by nginx / load balancers in front of this service).
    """
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    if request.client:
        return request.client.host
    return "unknown"


def check_rate_limit(request: Request) -> None:
    """
    Sliding-window rate limit check.

    Raises:
        HTTPException 429: When the client exceeds the configured request rate.
    """
    ip = _get_client_ip(request)
    now = time.monotonic()
    window = _windows[ip]

    # Drop timestamps older than the window
    while window and now - window[0] > _WINDOW_SECONDS:
        window.popleft()

    if len(window) >= _MAX_REQUESTS:
        retry_after = int(_WINDOW_SECONDS - (now - window[0])) + 1
        raise HTTPException(
            status_code=429,
            detail=(
                f"Rate limit exceeded: max {_MAX_REQUESTS} requests "
                f"per {int(_WINDOW_SECONDS)}s window. "
                f"Retry after {retry_after}s."
            ),
            headers={"Retry-After": str(retry_after)},
        )

    window.append(now)
