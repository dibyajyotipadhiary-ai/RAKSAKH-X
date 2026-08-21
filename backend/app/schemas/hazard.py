"""
app/schemas/hazard.py — Pydantic schemas for Hazard entities.
"""
from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

# ── Enum literals (matching TypeScript HazardType / SeverityLevel) ────────────

HazardTypeEnum = Literal[
    "cyclone", "flood", "earthquake", "landslide", "heatwave",
    "fire", "drought", "tsunami", "industrial", "biological", "chemical", "other",
]

SeverityEnum = Literal["critical", "high", "medium", "low", "info"]

HazardStatusEnum = Literal["new", "active", "detected", "updated", "escalated", "resolved", "expired"]


# ── Base ──────────────────────────────────────────────────────────────────────

class HazardBase(BaseModel):
    type: HazardTypeEnum
    title: str = Field(..., min_length=3, max_length=500)
    description: Optional[str] = None
    severity: SeverityEnum
    confidence: Optional[float] = Field(None, ge=0, le=100)
    status: HazardStatusEnum = "active"
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    location: Optional[str] = None
    affected_area_km2: Optional[float] = Field(None, ge=0)
    estimated_population: Optional[int] = Field(None, ge=0)
    expires_at: Optional[datetime] = None


# ── Create ────────────────────────────────────────────────────────────────────

class HazardCreate(HazardBase):
    detected_at: Optional[datetime] = None


# ── Update ────────────────────────────────────────────────────────────────────

class HazardUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=500)
    description: Optional[str] = None
    severity: Optional[SeverityEnum] = None
    confidence: Optional[float] = Field(None, ge=0, le=100)
    status: Optional[HazardStatusEnum] = None
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    location: Optional[str] = None
    affected_area_km2: Optional[float] = None
    estimated_population: Optional[int] = None
    expires_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None


# ── Response ──────────────────────────────────────────────────────────────────

class HazardResponse(HazardBase):
    id: str
    detected_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Query filters ─────────────────────────────────────────────────────────────

class HazardFilters(BaseModel):
    type: Optional[HazardTypeEnum] = None
    severity: Optional[SeverityEnum] = None
    status: Optional[HazardStatusEnum] = None
    state: Optional[str] = None
    min_confidence: Optional[float] = Field(None, ge=0, le=100)
    from_date: Optional[datetime] = None
    to_date: Optional[datetime] = None
    # Geographic radius query
    lat: Optional[float] = Field(None, ge=-90, le=90)
    lng: Optional[float] = Field(None, ge=-180, le=180)
    radius_km: Optional[float] = Field(None, gt=0)
    # Pagination
    page: int = Field(1, ge=1)
    page_size: int = Field(50, ge=1, le=200)
