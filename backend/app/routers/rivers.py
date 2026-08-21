"""
app/routers/rivers.py — FastAPI endpoints for Real River Telemetry.
"""
from __future__ import annotations

import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.river import RiverStationData, RiverStationListResponse
from app.services.river_service import river_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/rivers", tags=["River Flood Intelligence"])


@router.get(
    "",
    response_model=RiverStationListResponse,
    summary="Get real CWC river stations telemetry list",
    description="Fetches real-time water levels, discharge flow rates, hydrographs, and alert states across CWC stations.",
)
async def get_river_stations(
    state: Optional[str] = Query(None, description="Filter by state name"),
    river: Optional[str] = Query(None, description="Filter by river name"),
) -> RiverStationListResponse:
    """Fetch live river gauge telemetries across CWC stations."""
    try:
        stations = await river_service.get_river_stations(state=state, river=river)
        return RiverStationListResponse(
            success=True,
            count=len(stations),
            data=stations,
        )
    except Exception as exc:
        logger.exception("Error in GET /rivers: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve river flood telemetry data",
        )


@router.get(
    "/{station_id}",
    response_model=RiverStationData,
    summary="Get single CWC river station telemetry by ID",
    description="Returns live hydrograph telemetry, water levels, and discharge for a specific CWC station ID.",
)
async def get_river_station_by_id(station_id: str) -> RiverStationData:
    """Fetch single river station telemetry by ID."""
    try:
        station = await river_service.get_station_by_id(station_id)
        if not station:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"River station with ID '{station_id}' not found",
            )
        return station
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Error in GET /rivers/%s: %s", station_id, exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve river station telemetry",
        )
