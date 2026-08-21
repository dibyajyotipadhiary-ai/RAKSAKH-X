"""
app/schemas/earthquake.py — Pydantic schemas for Real Earthquake Telemetry API.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, Field


class NearbyCity(BaseModel):
    name: str = Field(..., description="Name of nearby urban center")
    distanceKm: float = Field(..., description="Approximate distance in km from epicenter")


class SeismicEventData(BaseModel):
    id: str = Field(..., description="Unique USGS / NCS event identifier, e.g. us7000kxyz")
    magnitude: float = Field(..., description="Richter / Moment magnitude scale value")
    epicenter: str = Field(..., description="Epicenter location description, e.g., '23 km NE of Jurm'")
    state: str = Field(..., description="State / Province or Region name")
    latitude: float = Field(..., description="Geographic latitude of epicenter")
    longitude: float = Field(..., description="Geographic longitude of epicenter")
    depthKm: float = Field(..., description="Focal depth in kilometers")
    affectedRadiusKm: float = Field(..., description="Estimated felt tremor radius in km")
    severity: str = Field(..., description="Severity rating: 'critical', 'high', 'medium', 'low'")
    timestamp: str = Field(..., description="Human-formatted event time, e.g. '2026-08-17 14:30 IST'")
    eventTime: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="UTC event timestamp")
    nearbyCities: List[NearbyCity] = Field(default_factory=list, description="Nearest major urban centers")
    tsunami: int = Field(default=0, description="1 if tsunami warning flag is set, 0 otherwise")
    status: str = Field(default="reviewed", description="Event review status: 'reviewed', 'automatic'")
    source: str = Field(default="USGS / NCS Seismology Network", description="Source provider identifier")
    cached: bool = Field(default=False, description="True if served from Redis cache")


class SeismicEventListResponse(BaseModel):
    success: bool = True
    count: int
    data: List[SeismicEventData]
