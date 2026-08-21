"""
app/routers/health.py — Health check endpoint.
"""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.redis import get_redis

logger = logging.getLogger(__name__)
router = APIRouter(tags=["health"])


@router.get("/health", summary="Health check")
async def health_check(db: AsyncSession = Depends(get_db)) -> dict:
    """
    Returns service health status including:
    - API status
    - PostgreSQL connection
    - PostGIS availability
    - Redis connection
    """
    result: dict = {
        "status": "ok",
        "api": "ok",
        "database": "unknown",
        "postgis": "unknown",
        "redis": "unknown",
    }

    # ── Database ping ─────────────────────────────────────────────────────────
    try:
        await db.execute(text("SELECT 1"))
        result["database"] = "ok"
    except Exception as exc:
        result["database"] = f"error: {exc}"
        result["status"] = "degraded"

    # ── PostGIS check ─────────────────────────────────────────────────────────
    try:
        postgis_result = await db.execute(text("SELECT PostGIS_version()"))
        version = postgis_result.scalar_one_or_none()
        result["postgis"] = version or "ok"
    except Exception as exc:
        result["postgis"] = f"unavailable: {exc}"
        # PostGIS absence doesn't make the API degrade

    # ── Redis ping ────────────────────────────────────────────────────────────
    redis = get_redis()
    if redis is not None:
        try:
            await redis.ping()
            result["redis"] = "ok"
        except Exception as exc:
            result["redis"] = f"error: {exc}"
    else:
        result["redis"] = "not_connected"

    return result
