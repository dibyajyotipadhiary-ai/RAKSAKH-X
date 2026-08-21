import logging
import math
from datetime import datetime, timezone
from typing import Optional, Tuple

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql import func

from app.ingestion.base import RawIncident
from app.models.alert import Alert

logger = logging.getLogger(__name__)


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great circle distance in km between two lat/lon points."""
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2.0) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c


async def ingest_incident(
    db: AsyncSession, raw: RawIncident
) -> Tuple[str, Optional[Alert]]:
    """
    Ingests a normalized RawIncident with two-tier deduplication:
    - Tier 1 (Exact Match): (source, source_event_id) match -> UPDATE or SKIP
    - Tier 2 (Cross-Source Match): same hazard_type within 60km and within 6 hours -> CORROBORATE/SKIP
    - Otherwise -> INSERT new Alert
    """
    try:
        # 1. Tier 1 Deduplication: Exact (source, source_event_id) lookup
        stmt = select(Alert).where(
            Alert.source == raw.source,
            Alert.source_event_id == raw.source_event_id,
        ).order_by(Alert.issued_at.desc())
        result = await db.execute(stmt)
        existing_alert = result.scalars().first()

        if existing_alert is not None:
            # Check if external event was modified since last ingestion
            needs_update = False

            if raw.source_updated_at and existing_alert.source_updated_at:
                if raw.source_updated_at > existing_alert.source_updated_at:
                    needs_update = True
            elif raw.title != existing_alert.title or raw.severity != existing_alert.severity:
                needs_update = True
            elif raw.latitude != existing_alert.latitude or raw.longitude != existing_alert.longitude:
                needs_update = True

            if needs_update:
                existing_alert.title = raw.title
                existing_alert.summary = raw.summary
                existing_alert.severity = raw.severity
                existing_alert.status = raw.status
                existing_alert.state = raw.state
                existing_alert.district = raw.district
                existing_alert.confidence_score = raw.confidence_score
                existing_alert.confidence_breakdown = raw.confidence_breakdown
                existing_alert.affected_population_raw = raw.affected_population_raw
                existing_alert.affected_radius_km = raw.affected_radius_km
                existing_alert.latitude = raw.latitude
                existing_alert.longitude = raw.longitude
                existing_alert.primary_action = raw.primary_action
                existing_alert.role_actions = raw.role_actions
                existing_alert.source_url = raw.source_url
                existing_alert.source_updated_at = raw.source_updated_at
                existing_alert.expires_at = raw.expires_at
                existing_alert.updated_at = datetime.now(timezone.utc)

                return "updated", existing_alert

            # Identical payload skipped
            return "skipped", existing_alert

        # 2. Tier 2 Cross-Source Deduplication (Corroboration)
        # If coordinates and issued_at are available, check for duplicate reporting of the same physical event
        if raw.latitude is not None and raw.longitude is not None and raw.issued_at is not None:
            recent_stmt = (
                select(Alert)
                .where(
                    Alert.hazard_type == raw.hazard_type,
                    Alert.latitude.is_not(None),
                    Alert.longitude.is_not(None),
                )
                .order_by(Alert.issued_at.desc())
                .limit(25)
            )
            recent_res = await db.execute(recent_stmt)
            recent_candidates = recent_res.scalars().all()

            for cand in recent_candidates:
                if cand.latitude is None or cand.longitude is None or cand.issued_at is None:
                    continue

                dist_km = _haversine_km(raw.latitude, raw.longitude, cand.latitude, cand.longitude)
                time_diff_hrs = abs((raw.issued_at - cand.issued_at).total_seconds()) / 3600.0

                # Same event reported within 60km and within 6 hours
                if dist_km <= 60.0 and time_diff_hrs <= 6.0:
                    cand.confidence_score = min(99.0, (cand.confidence_score or 85.0) + 5.0)
                    cand.updated_at = datetime.now(timezone.utc)
                    if raw.expires_at:
                        cand.expires_at = raw.expires_at
                    logger.info(
                        "Cross-source corroboration: %s [%s] matched existing alert %s [%s] (dist=%.1f km, time=%.1fh)",
                        raw.source,
                        raw.source_event_id,
                        cand.id,
                        cand.source,
                        dist_km,
                        time_diff_hrs,
                    )
                    return "updated", cand

        # 3. INSERT New Alert
        now_dt = datetime.now(timezone.utc)
        new_alert = Alert(
            title=raw.title,
            summary=raw.summary,
            hazard_type=raw.hazard_type,
            severity=raw.severity,
            status=raw.status,
            issued_by=raw.issued_by,
            state=raw.state,
            district=raw.district,
            confidence_score=raw.confidence_score,
            confidence_breakdown=raw.confidence_breakdown,
            affected_population_raw=raw.affected_population_raw,
            affected_radius_km=raw.affected_radius_km,
            latitude=raw.latitude,
            longitude=raw.longitude,
            primary_action=raw.primary_action,
            role_actions=raw.role_actions,
            issued_at=raw.issued_at or now_dt,
            expires_at=raw.expires_at,
            source=raw.source,
            source_event_id=raw.source_event_id,
            source_url=raw.source_url,
            source_updated_at=raw.source_updated_at,
            ingested_at=now_dt,
            updated_at=now_dt,
        )
        db.add(new_alert)
        return "inserted", new_alert


    except Exception as exc:
        logger.error(
            "Failed to ingest incident (source=%s, id=%s): %s",
            raw.source,
            raw.source_event_id,
            exc,
        )
        raise

