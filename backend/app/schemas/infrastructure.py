"""
app/schemas/infrastructure.py — Pydantic schemas for Infrastructure entities.
"""
from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

InfraTypeEnum = Literal[
    "hospital", "emergency_shelter", "shelter", "fire_station", "police_station",
    "government", "school", "bridge", "dam", "airport", "railway_station", "road", "power_station", "other"
]
InfraStatusEnum = Literal["operational", "degraded", "offline", "unknown"]



class InfrastructureBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=300)
    type: InfraTypeEnum
    state: Optional[str] = None
    district: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    status: InfraStatusEnum = "operational"
    capacity: Optional[int] = Field(None, ge=0)
    current_occupancy: Optional[int] = Field(None, ge=0)
    contact_number: Optional[str] = None


class InfrastructureCreate(InfrastructureBase):
    pass


class InfrastructureUpdate(BaseModel):
    status: Optional[InfraStatusEnum] = None
    current_occupancy: Optional[int] = None
    contact_number: Optional[str] = None


class InfrastructureResponse(InfrastructureBase):
    id: str
    last_updated: datetime
    created_at: datetime

    model_config = {"from_attributes": True}


class NearbyInfrastructureResponse(InfrastructureResponse):
    distance_km: float
    direction: Optional[str] = None
    verification_status: str = "verified"
    source: str = "PostgreSQL DB / PostGIS"


class ReverseGeocodeResponse(BaseModel):
    country: str = "India"
    state: str = "Unknown State"
    district: str = "Unknown District"
    city_locality: str = "Unknown Locality"
    formatted_address: str = "Unknown Area"
    latitude: float
    longitude: float
    is_in_india: bool = True
    source: str = "Geospatial Boundary & Reverse Geocoder"

