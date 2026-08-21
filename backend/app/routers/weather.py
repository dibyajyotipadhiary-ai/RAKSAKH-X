"""
app/routers/weather.py — FastAPI endpoints for real Weather Intelligence.
"""
from __future__ import annotations

import logging
from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query, status

from app.schemas.weather import WeatherData, WeatherStationListResponse
from app.services.weather_service import weather_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/weather", tags=["Weather Intelligence"])


@router.get(
    "",
    response_model=WeatherData,
    summary="Get real weather data for geographic coordinates",
    description="Fetches live telemetry and 4-day forecast from Open-Meteo API with 10-min Redis caching.",
)
async def get_weather(
    latitude: float = Query(..., ge=-90.0, le=90.0, description="Latitude between -90.0 and 90.0"),
    longitude: float = Query(..., ge=-180.0, le=180.0, description="Longitude between -180.0 and 180.0"),
    location_name: Optional[str] = Query(None, description="Optional custom location name"),
    state: Optional[str] = Query(None, description="Optional state name"),
) -> WeatherData:
    """Fetch live weather data for given coordinates."""
    try:
        data = await weather_service.get_weather(
            latitude=latitude,
            longitude=longitude,
            location_name=location_name,
            state=state,
        )
        return data
    except Exception as exc:
        logger.exception("Error in GET /weather: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve weather intelligence data",
        )


@router.get(
    "/stations",
    response_model=WeatherStationListResponse,
    summary="Get regional weather stations telemetry list",
    description="Returns live weather telemetry across key IMD regional observatories in India.",
)
async def get_weather_stations() -> WeatherStationListResponse:
    """Fetch live weather telemetries across key Indian regional observatories."""
    try:
        stations = await weather_service.get_regional_observatories()
        return WeatherStationListResponse(
            success=True,
            count=len(stations),
            data=stations,
        )
    except Exception as exc:
        logger.exception("Error in GET /weather/stations: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve regional weather observatories list",
        )
