"""
app/core/deps.py — FastAPI dependency injection providers.
"""
from __future__ import annotations

from typing import AsyncGenerator, Optional

from fastapi import Depends
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.redis import get_redis as _get_redis_client


# ── Database session ──────────────────────────────────────────────────────────
async def db_session(
    session: AsyncSession = Depends(get_db),
) -> AsyncGenerator[AsyncSession, None]:
    """Alias for the database session dependency."""
    yield session


# ── Redis ─────────────────────────────────────────────────────────────────────
def redis_client() -> Optional[Redis]:
    """Provide the Redis client (may be None if Redis is unavailable)."""
    return _get_redis_client()
