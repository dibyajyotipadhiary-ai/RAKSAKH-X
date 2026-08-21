"""
app/routers/earthquakes.py — FastAPI endpoints for Real Earthquake Telemetry.
"""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.earthquake import SeismicEventData, SeismicEventListResponse
from app.services.earthquake_service import earthquake_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/earthquakes", tags=["Seismic Activity Monitor"])


@router.get(
    "",
    response_model=SeismicEventListResponse,
    summary="Get real seismic events list from USGS / NCS Broadband Network",
    description="Fetches real earthquake events with magnitude, focal depth, epicenter, and proximity analysis.",
)
async def get_seismic_events(
    min_magnitude: float = Query(0.0, ge=0.0, le=10.0, description="Minimum magnitude filter"),
    limit: int = Query(50, ge=1, le=200, description="Maximum number of events"),
    lat: Optional[float] = Query(None, ge=-90.0, le=90.0, description="Center latitude for radial search"),
    lng: Optional[float] = Query(None, ge=-180.0, le=180.0, description="Center longitude for radial search"),
    radius_km: Optional[float] = Query(None, ge=1.0, le=5000.0, description="Radial search distance in kilometers"),
) -> SeismicEventListResponse:
    """Fetch live seismic activity telemetries."""
    try:
        events = await earthquake_service.get_seismic_events(
            min_magnitude=min_magnitude,
            limit=limit,
            lat=lat,
            lng=lng,
            radius_km=radius_km,
        )
        return SeismicEventListResponse(
            success=True,
            count=len(events),
            data=events,
        )
    except Exception as exc:
        logger.exception("Error in GET /earthquakes: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve real-time seismic activity data",
        )


@router.get(
    "/{event_id}",
    response_model=SeismicEventData,
    summary="Get single earthquake event details by ID",
    description="Returns detailed telemetry for a specific earthquake event ID.",
)
async def get_earthquake_by_id(event_id: str) -> SeismicEventData:
    """Fetch single earthquake event telemetry by ID."""
    try:
        event = await earthquake_service.get_event_by_id(event_id)
        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Earthquake event with ID '{event_id}' not found",
            )
        return event
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Error in GET /earthquakes/%s: %s", event_id, exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve seismic event telemetry",
        )
