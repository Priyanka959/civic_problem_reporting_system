# app/main.py
# FastAPI application entry point for the Smart City AI microservice.
# Registers logging middleware, CORS, and all routers (health, predict, batch, stats).
# Uses lifespan context manager (modern FastAPI pattern) instead of on_event.

import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.middleware.logging_middleware import RequestLoggingMiddleware
from app.routers import batch, health, predict, stats

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


# ── Lifespan ───────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Smart City AI Service started using Gemini API")
    yield
    logger.info("Smart City AI Service shutting down")


# ── App instance ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="Smart City AI Service",
    description="Gemini-powered complaint classifier",
    version="1.0.0",
    lifespan=lifespan,
)

# ── Middleware (order matters: outermost = first to receive, last to send) ─────
app.add_middleware(RequestLoggingMiddleware)

allowed_origin = os.getenv("ALLOWED_ORIGIN", "http://localhost:5000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[allowed_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(health.router,   tags=["Health"])
app.include_router(predict.router,  prefix="/predict",  tags=["Predict"])
app.include_router(batch.router,    prefix="/batch",    tags=["Batch"])
app.include_router(stats.router,    prefix="/stats",    tags=["Stats"])
