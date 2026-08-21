"""
app/schemas/river.py — Pydantic schemas for River Telemetry API.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, Field


class HourlyRiverHistory(BaseModel):
    time: str = Field(..., description="Time label, e.g., '00:00', '04:00', 'Now'")
    level: float = Field(..., description="Gauge water level in meters")
    danger: float = Field(..., description="Danger mark threshold in meters")


class RiverStationData(BaseModel):
    id: str = Field(..., description="CWC station identifier, e.g. RIV-DL-01")
    riverName: str = Field(..., description="Name of the river, e.g. Yamuna")
    stationName: str = Field(..., description="Name of the observatory station")
    state: str = Field(..., description="State where station is located")
    district: str = Field(..., description="District name")
    latitude: float = Field(..., description="Geographic latitude")
    longitude: float = Field(..., description="Geographic longitude")
    currentLevelM: float = Field(..., description="Current water level in meters")
    warningLevelM: float = Field(..., description="Warning mark level in meters")
    dangerLevelM: float = Field(..., description="Danger mark level in meters")
    flowRateCusecs: float = Field(..., description="Discharge flow rate in cusecs")
    trend: str = Field(..., description="Level trend: 'rising', 'falling', or 'steady'")
    status: str = Field(..., description="Station operational status: 'operational', 'degraded', 'offline'")
    severity: str = Field(..., description="Severity level: 'critical', 'high', 'medium', 'low'")
    hourlyHistory: List[HourlyRiverHistory] = Field(default_factory=list, description="24-hour hydrograph telemetry readings")
    updatedAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="Telemetry timestamp")
    cached: bool = Field(default=False, description="True if served from Redis cache")


class RiverStationListResponse(BaseModel):
    success: bool = True
    count: int
    data: List[RiverStationData]
