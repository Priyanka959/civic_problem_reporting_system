# app/middleware/logging_middleware.py
# Structured request/response logging middleware for the Smart City AI microservice.
# Logs method, path, status code, and duration for every request.
# Skips logging for /health to avoid noise in high-frequency health-check scenarios.

import logging
import time

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = logging.getLogger("access")

# Paths that are polled frequently and should not flood the logs
_SILENT_PATHS = {"/health"}


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """
    ASGI middleware that wraps every request and emits one structured log line:

        GET  /predict  200  42ms
        POST /predict  400  3ms

    For unhandled exceptions, logs 500 and re-raises so FastAPI's error
    handler can still return a proper JSON response to the caller.
    """

    async def dispatch(self, request: Request, call_next) -> Response:
        start = time.monotonic()
        status_code = 500  # default if an exception is raised before response

        try:
            response: Response = await call_next(request)
            status_code = response.status_code
            return response
        except Exception:
            raise
        finally:
            if request.url.path not in _SILENT_PATHS:
                elapsed_ms = round((time.monotonic() - start) * 1000, 1)
                logger.info(
                    "%-6s %-30s %d  %sms",
                    request.method,
                    request.url.path,
                    status_code,
                    elapsed_ms,
                )
