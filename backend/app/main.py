"""
app/main.py — FastAPI + Socket.IO application entry point.
India Hazard Intelligence Platform — Backend API v1 with Real-Time Bidirectional Telemetry.
"""
from __future__ import annotations

import logging
import sys
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import socketio

from app.core.config import settings
from app.core.database import Base, engine
from app.core.redis import close_redis, init_redis
from app.core.socket_manager import sio
from app.ingestion import ingestion_scheduler
from app.routers import (
    alerts,
    auth,
    crowd_reports,
    earthquakes,
    evidence,
    fires,
    flood_history,
    hazards,
    health,
    infrastructure,
    ingestion,
    notifications,
    observations,
    rivers,
    weather,
)

# ── Logging ───────────────────────────────────────────────────────────────────
if sys.platform == "win32" and hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Initialise database tables, Redis, and ingestion worker on startup."""
    logger.info("Starting India Hazard Intelligence API & Real-Time Engine v%s", settings.VERSION)

    # 1. PostgreSQL schema verification
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("PostgreSQL database tables synchronized")
    except Exception as db_init_err:
        logger.warning("Database schema check warning: %s", db_init_err)

    # 2. Redis — graceful: backend works without it
    await init_redis()

    # 3. Start automated incident ingestion background worker
    ingestion_scheduler.start()

    yield

    # Cleanup
    await ingestion_scheduler.stop()
    await close_redis()
    logger.info("India Hazard Intelligence API shut down cleanly")


# ── FastAPI Application Instance ──────────────────────────────────────────────
fastapi_app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    docs_url=f"{settings.API_V1_PREFIX}/docs",
    redoc_url=f"{settings.API_V1_PREFIX}/redoc",
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

if hasattr(settings, "cors_origins_list") and settings.cors_origins_list:
    origins = list(set(origins + list(settings.cors_origins_list)))

fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@fastapi_app.exception_handler(Exception)
async def generic_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    logger.exception("Unhandled exception on %s %s", request.method, request.url.path)
    response = JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": str(exc),
            "code": "INTERNAL_ERROR",
        },
    )
    origin = request.headers.get("origin")
    if origin:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
    return response


# ── Routers ───────────────────────────────────────────────────────────────────
PREFIX = settings.API_V1_PREFIX

fastapi_app.include_router(auth.router, prefix=PREFIX)
fastapi_app.include_router(health.router, prefix=PREFIX)
fastapi_app.include_router(hazards.router, prefix=PREFIX)
fastapi_app.include_router(crowd_reports.router, prefix=PREFIX)
fastapi_app.include_router(alerts.router, prefix=PREFIX)
fastapi_app.include_router(ingestion.router, prefix=PREFIX)
fastapi_app.include_router(observations.router, prefix=PREFIX)
fastapi_app.include_router(infrastructure.router, prefix=PREFIX)
fastapi_app.include_router(evidence.router, prefix=PREFIX)
fastapi_app.include_router(notifications.router, prefix=PREFIX)
fastapi_app.include_router(weather.router, prefix=PREFIX)
fastapi_app.include_router(rivers.router, prefix=PREFIX)
fastapi_app.include_router(earthquakes.router, prefix=PREFIX)
fastapi_app.include_router(fires.router, prefix=PREFIX)
fastapi_app.include_router(flood_history.router, prefix=PREFIX)


# ── Root Redirect Endpoints ───────────────────────────────────────────────────
@fastapi_app.get("/", include_in_schema=False)
async def root() -> dict:
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": f"{settings.API_V1_PREFIX}/docs",
    }


@fastapi_app.get(settings.API_V1_PREFIX, include_in_schema=False)
@fastapi_app.get(f"{settings.API_V1_PREFIX}/", include_in_schema=False)
async def api_root() -> dict:
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": f"{settings.API_V1_PREFIX}/docs",
        "health": f"{settings.API_V1_PREFIX}/health",
    }


# ── Mount Socket.IO onto ASGI Application ──────────────────────────────────────
# This enables bi-directional WebSocket and HTTP API endpoints on port 8000
app = socketio.ASGIApp(sio, other_asgi_app=fastapi_app)
