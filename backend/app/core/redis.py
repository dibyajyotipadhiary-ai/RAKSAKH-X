"""
app/core/redis.py — Redis client with connection pooling and graceful fallback.
Redis is used for caching frequently requested data (hazards, crowd reports)
and rate limiting. The backend works without Redis but degrades to uncached.
"""
from __future__ import annotations

import logging
from typing import Optional

import redis.asyncio as aioredis
from redis.asyncio import Redis

from app.core.config import settings

logger = logging.getLogger(__name__)

# ── Module-level client (initialised on startup) ──────────────────────────────
_redis_client: Optional[Redis] = None


async def init_redis() -> Optional[Redis]:
    """
    Attempt to connect to Redis. Returns a client on success or None if
    Redis is unavailable (backend still works without it).
    """
    global _redis_client
    try:
        client = aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
            socket_connect_timeout=3,
            socket_timeout=3,
        )
        await client.ping()
        _redis_client = client
        logger.info("✅ Redis connected: %s", settings.REDIS_URL)
        return client
    except Exception as exc:
        logger.warning(
            "⚠️  Redis unavailable (%s). Caching disabled — "
            "backend will function without it.",
            exc,
        )
        _redis_client = None
        return None


async def close_redis() -> None:
    """Close Redis connection on application shutdown."""
    global _redis_client
    if _redis_client is not None:
        await _redis_client.aclose()
        _redis_client = None
        logger.info("Redis connection closed.")


def get_redis() -> Optional[Redis]:
    """Return the Redis client, or None if not connected."""
    return _redis_client


# ── Cache helpers ─────────────────────────────────────────────────────────────

async def cache_get(key: str) -> Optional[str]:
    """Get a cached value. Returns None if Redis unavailable or key missing."""
    client = get_redis()
    if client is None:
        return None
    try:
        return await client.get(key)
    except Exception as exc:
        logger.debug("Redis GET failed for key=%s: %s", key, exc)
        return None


async def cache_set(key: str, value: str, ttl: int = 300) -> None:
    """Set a cached value with TTL in seconds. Silently skips if unavailable."""
    client = get_redis()
    if client is None:
        return
    try:
        await client.setex(key, ttl, value)
    except Exception as exc:
        logger.debug("Redis SET failed for key=%s: %s", key, exc)


async def cache_delete(key: str) -> None:
    """Delete a cache entry. Silently skips if Redis unavailable."""
    client = get_redis()
    if client is None:
        return
    try:
        await client.delete(key)
    except Exception as exc:
        logger.debug("Redis DEL failed for key=%s: %s", key, exc)


async def cache_delete_pattern(pattern: str) -> None:
    """Delete all keys matching a pattern (e.g. 'hazards:*')."""
    client = get_redis()
    if client is None:
        return
    try:
        keys = await client.keys(pattern)
        if keys:
            await client.delete(*keys)
    except Exception as exc:
        logger.debug("Redis PATTERN DEL failed for %s: %s", pattern, exc)
