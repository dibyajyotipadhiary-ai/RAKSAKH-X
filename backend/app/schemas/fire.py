"""
app/schemas/fire.py — Pydantic schemas for Real Satellite Fire/Wildfire Telemetry API.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, Field


class FireClusterData(BaseModel):
    id: str = Field(..., description="Unique satellite fire event ID, e.g. EONET_22692 or FIR-OD-01")
    location: str = Field(..., description="Location / Biosphere reserve name, e.g. Similipal Core Forest Range")
    state: str = Field(..., description="State name, e.g. Odisha")
    district: str = Field(..., description="District name, e.g. Mayurbhanj")
    latitude: float = Field(..., description="Geographic latitude")
    longitude: float = Field(..., description="Geographic longitude")
    severity: str = Field(..., description="Severity rating: 'critical', 'high', 'medium', 'low'")
    activeHotspots: int = Field(..., description="Count of active thermal hotspot detections")
    affectedAreaHectares: int = Field(..., description="Estimated affected forest area in hectares")
    windSpeedKmph: int = Field(..., description="Surface wind speed in km/h")
    windDirection: str = Field(..., description="Wind direction vector, e.g. NW, SE")
    nearbyPopulation: str = Field(..., description="Estimated fringe population exposed")
    nearbyInfra: str = Field(..., description="Nearest critical infrastructure asset")
    detectedAt: str = Field(..., description="Detection timestamp, e.g. '2026-08-14T19:00:00Z'")
    source: str = Field(default="NASA EONET / MODIS-FIRMS Satellite System", description="Data source identifier")
    cached: bool = Field(default=False, description="True if served from Redis cache")


class FireClusterListResponse(BaseModel):
    success: bool = True
    count: int
    data: List[FireClusterData]
