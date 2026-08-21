"""
app/schemas/alert.py — Pydantic schemas for Alert entities.
"""
from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

AlertStatusEnum = Literal["new", "active", "updated", "escalated", "resolved", "expired", "acknowledged"]
HazardTypeEnum = Literal[
    "cyclone", "flood", "earthquake", "landslide", "heatwave",
    "fire", "drought", "tsunami", "industrial", "biological", "chemical", "other",
]
SeverityEnum = Literal["critical", "high", "moderate", "low", "information", "medium", "info"]



class AlertBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=500)
    summary: Optional[str] = None
    hazard_type: HazardTypeEnum
    severity: SeverityEnum
    status: AlertStatusEnum = "active"
    issued_by: str = "India Hazard Intelligence"
    state: Optional[str] = None
    district: Optional[str] = None
    confidence_score: Optional[float] = Field(None, ge=0, le=100)
    affected_population_raw: Optional[int] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    expires_at: Optional[datetime] = None
    source: Optional[str] = "manual"
    source_event_id: Optional[str] = None
    source_url: Optional[str] = None


class AlertCreate(AlertBase):
    hazard_id: Optional[str] = None
    source_updated_at: Optional[datetime] = None
    ingested_at: Optional[datetime] = None


class AlertUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    severity: Optional[SeverityEnum] = None
    status: Optional[AlertStatusEnum] = None
    confidence_score: Optional[float] = None
    expires_at: Optional[datetime] = None
    source_updated_at: Optional[datetime] = None


class AlertResponse(AlertBase):
    id: str
    hazard_id: Optional[str] = None
    source_updated_at: Optional[datetime] = None
    ingested_at: Optional[datetime] = None
    issued_at: datetime
    updated_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}
