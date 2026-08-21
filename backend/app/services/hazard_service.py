"""
app/services/hazard_service.py — Business logic for Hazard operations.
Includes Redis caching, PostGIS geographic queries, and filter support.
"""
from __future__ import annotations

import json
import logging
import math
from typing import List, Optional, Sequence

from sqlalchemy import and_, cast, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.redis import cache_delete_pattern, cache_get, cache_set
from app.core.config import settings
from app.models.hazard import Hazard
from app.schemas.hazard import HazardCreate, HazardFilters, HazardResponse, HazardUpdate

logger = logging.getLogger(__name__)

_CACHE_PREFIX = "hazards"


def _cache_key(**kwargs: object) -> str:
    """Generate a deterministic cache key from filter parameters."""
    parts = ":".join(f"{k}={v}" for k, v in sorted(kwargs.items()) if v is not None)
    return f"{_CACHE_PREFIX}:{parts or 'all'}"


def _row_to_response(row: Hazard) -> HazardResponse:
    """
    Build a HazardResponse from an ORM row.

    CE-2: Excludes `location` and `affected_area` geography columns from the
    response since they are PostGIS binary geography data (topology.geography)
    that cannot be serialized as plain strings. Lat/lng floats are used instead.
    """
    return HazardResponse(
        id=row.id,
        type=row.type,
        title=row.title,
        description=row.description,
        severity=row.severity,
        confidence=float(row.confidence) if row.confidence is not None else None,
        status=row.status,
        latitude=row.latitude,
        longitude=row.longitude,
        location=None,       # geography column — excluded (use lat/lng)
        affected_area_km2=float(row.affected_area_km2) if row.affected_area_km2 is not None else None,
        estimated_population=row.estimated_population,
        expires_at=row.expires_at,
        detected_at=row.detected_at,
        updated_at=row.updated_at,
        resolved_at=row.resolved_at,
        created_at=row.created_at,
    )


async def get_hazards(
    db: AsyncSession,
    filters: HazardFilters,
) -> List[HazardResponse]:
    """Fetch hazards with optional filters and caching."""

    # ── Cache lookup ──────────────────────────────────────────────────────────
    cache_key = _cache_key(
        type=filters.type,
        severity=filters.severity,
        status=filters.status,
        state=filters.state,
        min_confidence=filters.min_confidence,
        page=filters.page,
        page_size=filters.page_size,
    )
    cached = await cache_get(cache_key)
    if cached:
        logger.debug("Cache HIT: %s", cache_key)
        return [HazardResponse.model_validate(item) for item in json.loads(cached)]

    # ── Build query ───────────────────────────────────────────────────────────
    stmt = select(Hazard).order_by(Hazard.created_at.desc())

    conditions = []

    if filters.type:
        conditions.append(Hazard.type == filters.type)
    if filters.severity:
        conditions.append(Hazard.severity == filters.severity)
    if filters.status:
        conditions.append(Hazard.status == filters.status)
    # NOTE: The `hazards` table has no text `state` column.
    # `location` is a PostGIS geography column and cannot be filtered with ilike.
    # State-based filtering on hazards is deferred until a `state` text column is added.
    if filters.state:
        logger.debug("State filter on hazards skipped: no state column on hazards table.")
    if filters.min_confidence is not None:
        conditions.append(Hazard.confidence >= filters.min_confidence)
    if filters.from_date:
        conditions.append(Hazard.created_at >= filters.from_date)
    if filters.to_date:
        conditions.append(Hazard.created_at <= filters.to_date)

    # ── PostGIS radius query ──────────────────────────────────────────────────
    if filters.lat is not None and filters.lng is not None and filters.radius_km:
        radius_m = filters.radius_km * 1000
        conditions.append(Hazard.latitude.isnot(None))
        conditions.append(Hazard.longitude.isnot(None))
        try:
            conditions.append(
                text(
                    "ST_DWithin("
                    "  ST_SetSRID(ST_MakePoint(hazards.longitude, hazards.latitude), 4326)::geography,"
                    f"  ST_SetSRID(ST_MakePoint({filters.lng}, {filters.lat}), 4326)::geography,"
                    f"  {radius_m}"
                    ")"
                )
            )
        except Exception as exc:
            logger.warning("PostGIS radius filter failed, falling back to bounding box: %s", exc)
            lat_delta = filters.radius_km / 111.0
            lng_delta = filters.radius_km / (111.0 * abs(math.cos(math.radians(filters.lat)) or 0.0001))
            conditions.extend([
                Hazard.latitude >= filters.lat - lat_delta,
                Hazard.latitude <= filters.lat + lat_delta,
                Hazard.longitude >= filters.lng - lng_delta,
                Hazard.longitude <= filters.lng + lng_delta,
            ])

    if conditions:
        stmt = stmt.where(and_(*conditions))

    # ── Pagination ────────────────────────────────────────────────────────────
    offset = (filters.page - 1) * filters.page_size
    stmt = stmt.offset(offset).limit(filters.page_size)

    result = await db.execute(stmt)
    rows: Sequence[Hazard] = result.scalars().all()

    hazards = [_row_to_response(row) for row in rows]

    # ── Cache result ──────────────────────────────────────────────────────────
    try:
        await cache_set(
            cache_key,
            json.dumps([h.model_dump(mode="json") for h in hazards]),
            ttl=settings.HAZARD_CACHE_TTL,
        )
    except Exception as exc:
        logger.debug("Cache SET failed: %s", exc)

    return hazards


async def get_hazard_by_id(
    db: AsyncSession, hazard_id: str
) -> Optional[HazardResponse]:
    """Fetch a single hazard by UUID."""
    result = await db.execute(select(Hazard).where(Hazard.id == hazard_id))
    row = result.scalar_one_or_none()
    if row is None:
        return None
    return _row_to_response(row)


async def create_hazard(
    db: AsyncSession, payload: HazardCreate
) -> HazardResponse:
    """Insert a new hazard record."""
    # Exclude `location` and `affected_area` — these are PostGIS geography columns
    # in the DB and cannot accept plain string values from the API schema.
    # Spatial geometry is queried via lat/lng using ST_MakePoint in radius queries.
    dump = payload.model_dump(exclude={"location", "affected_area"})
    hazard = Hazard(**dump)
    db.add(hazard)
    await db.flush()
    await db.refresh(hazard)
    await cache_delete_pattern(f"{_CACHE_PREFIX}:*")
    return _row_to_response(hazard)


async def update_hazard(
    db: AsyncSession, hazard_id: str, payload: HazardUpdate
) -> Optional[HazardResponse]:
    """Partially update a hazard record."""
    result = await db.execute(select(Hazard).where(Hazard.id == hazard_id))
    row = result.scalar_one_or_none()
    if row is None:
        return None

    # Exclude `location` and `affected_area` — PostGIS geography columns,
    # cannot accept plain string values from API schema.
    update_data = payload.model_dump(exclude_unset=True, exclude={"location", "affected_area"})
    for field, value in update_data.items():
        setattr(row, field, value)

    await db.flush()
    await db.refresh(row)
    await cache_delete_pattern(f"{_CACHE_PREFIX}:*")
    return _row_to_response(row)


async def delete_hazard(db: AsyncSession, hazard_id: str) -> bool:
    """Delete a hazard record. Returns True if found and deleted."""
    result = await db.execute(select(Hazard).where(Hazard.id == hazard_id))
    row = result.scalar_one_or_none()
    if row is None:
        return False
    await db.delete(row)
    await cache_delete_pattern(f"{_CACHE_PREFIX}:*")
    return True
