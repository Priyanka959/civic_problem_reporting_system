# app/routers/health.py
# Health check endpoint for the Smart City AI microservice.
# Used by the Node.js backend (and orchestration tools like Docker/K8s)
# to verify the service is running and confirm which AI model is active.

from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
async def health_check() -> dict:
    """
    Returns service health status.

    Response:
        status  : "ok" when the service is running normally
        service : service identifier
        version : API version
        model   : the Gemini model used for classification
    """
    return {
        "status": "ok",
        "service": "smart-city-ai",
        "version": "1.0.0",
        "model": "gemini-1.5-flash",
    }
