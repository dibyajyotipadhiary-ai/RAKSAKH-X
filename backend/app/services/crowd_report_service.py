"""
app/services/crowd_report_service.py — Business logic for CrowdReport operations.

CE-3 fix (2026-08-17):
Removed all `await db.commit()` calls from the service layer.
Transaction management is handled exclusively by `get_db()` in database.py,
which commits on successful request completion and rolls back on exceptions.

The service now uses `await db.flush()` to write pending changes to the DB
within the current transaction (making the ID/state available for refresh),
without finalizing the transaction. `get_db()` commits after the route handler
returns successfully.

This pattern is consistent with the hazard_service.py which already used
flush() + no commit.
"""
from __future__ import annotations

import json
import logging
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.redis import cache_delete_pattern, cache_get, cache_set
from app.models.crowd_report import CrowdReport
from app.schemas.crowd_report import (
    CrowdReportCreate,
    CrowdReportResponse,
    CrowdReportUpdate,
    UpvoteResponse,
)

logger = logging.getLogger(__name__)

_CACHE_PREFIX = "crowd_reports"


def _cache_key(suffix: str = "all") -> str:
    return f"{_CACHE_PREFIX}:{suffix}"


def _row_to_response(row: CrowdReport) -> CrowdReportResponse:
    return CrowdReportResponse.from_orm_row(row)


async def _safe_cache_clear() -> None:
    """Safely clear cache without crashing if Redis is offline."""
    try:
        await cache_delete_pattern(f"{_CACHE_PREFIX}:*")
    except Exception as exc:
        logger.debug("Cache DELETE pattern error (Redis offline): %s", exc)


async def get_reports(
    db: AsyncSession,
    status: Optional[str] = None,
    category: Optional[str] = None,
    state: Optional[str] = None,
    page: int = 1,
    page_size: int = 100,
) -> List[CrowdReportResponse]:
    """Fetch crowd reports with optional filters."""
    cache_key = _cache_key(f"s={status}:c={category}:st={state}:p={page}:ps={page_size}")
    
    try:
        cached = await cache_get(cache_key)
        if cached:
            data = json.loads(cached)
            return [CrowdReportResponse.model_validate(item) for item in data]
    except Exception as exc:
        logger.debug("Cache GET error: %s", exc)

    stmt = select(CrowdReport).order_by(CrowdReport.created_at.desc())

    if status:
        stmt = stmt.where(CrowdReport.status == status)
    if category:
        stmt = stmt.where(CrowdReport.category == category)
    if state:
        stmt = stmt.where(CrowdReport.state.ilike(f"%{state}%"))

    offset = (page - 1) * page_size
    stmt = stmt.offset(offset).limit(page_size)

    result = await db.execute(stmt)
    rows = result.scalars().all()

    reports = [_row_to_response(row) for row in rows]

    try:
        await cache_set(
            cache_key,
            json.dumps([r.model_dump(mode="json") for r in reports]),
            ttl=settings.CROWD_REPORT_CACHE_TTL,
        )
    except Exception as exc:
        logger.debug("Cache SET error: %s", exc)

    return reports


async def get_report_by_id(
    db: AsyncSession, report_id: str
) -> Optional[CrowdReportResponse]:
    """Fetch a single crowd report by UUID."""
    result = await db.execute(
        select(CrowdReport).where(CrowdReport.id == report_id)
    )
    row = result.scalar_one_or_none()
    return _row_to_response(row) if row else None


async def create_report(
    db: AsyncSession, payload: CrowdReportCreate
) -> CrowdReportResponse:
    """Insert a new crowd report.

    CE-3: No db.commit() here — get_db() commits the transaction on success.
    CE-4: Title is generated as '<Category> Report - <Location>' rather than
          using the raw location string, since the frontend form has no title field.
    """
    now = datetime.now(timezone.utc)

    # CE-4 fix: generate a meaningful title from category + location
    category_label = payload.category.replace("_", " ").title()
    title = f"{category_label} Report - {payload.location}"

    report = CrowdReport(
        id=str(uuid.uuid4()),
        title=title,
        category=payload.category,
        severity=payload.severity,
        status="pending",
        location=payload.location,
        district=payload.district,
        state=payload.state,
        latitude=payload.latitude,
        longitude=payload.longitude,
        description=payload.description,
        reporter_name=payload.reporter_name,
        reporter_phone=payload.reporter_phone,
        reporter_role="Citizen Reporter",
        reporter_reliability_pct=70,
        confidence_score=65,
        upvotes=1,
        media=[],
        created_at=now,
        updated_at=now,
    )
    db.add(report)
    # flush() writes to DB within the current transaction so refresh() can read
    # the generated state; get_db() will commit after the route handler returns.
    await db.flush()
    await db.refresh(report)

    await _safe_cache_clear()
    return _row_to_response(report)


async def update_report(
    db: AsyncSession, report_id: str, payload: CrowdReportUpdate
) -> Optional[CrowdReportResponse]:
    """Partially update a crowd report.

    CE-3: No db.commit() — get_db() commits on success.
    """
    result = await db.execute(
        select(CrowdReport).where(CrowdReport.id == report_id)
    )
    row = result.scalar_one_or_none()
    if row is None:
        return None

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, value)

    row.updated_at = datetime.now(timezone.utc)

    await db.flush()
    await db.refresh(row)
    await _safe_cache_clear()
    return _row_to_response(row)


async def delete_report(db: AsyncSession, report_id: str) -> bool:
    """Delete a crowd report. Returns True if deleted.

    CE-3: No db.commit() — get_db() commits on success.
    """
    result = await db.execute(
        select(CrowdReport).where(CrowdReport.id == report_id)
    )
    row = result.scalar_one_or_none()
    if row is None:
        return False
    await db.delete(row)
    await db.flush()
    await _safe_cache_clear()
    return True


async def upvote_report(
    db: AsyncSession, report_id: str
) -> Optional[UpvoteResponse]:
    """Atomically increment the upvote count for a report.

    CE-3: No db.commit() — get_db() commits on success.
    SELECT FOR UPDATE acquires a row-level lock within the current transaction;
    the lock is released when get_db() commits after the route handler returns.
    """
    result = await db.execute(
        select(CrowdReport)
        .where(CrowdReport.id == report_id)
        .with_for_update()
    )
    row = result.scalar_one_or_none()
    if row is None:
        return None

    row.upvotes = (row.upvotes or 0) + 1
    row.updated_at = datetime.now(timezone.utc)

    await db.flush()
    await db.refresh(row)
    await _safe_cache_clear()
    return UpvoteResponse(id=row.id, upvotes=row.upvotes)