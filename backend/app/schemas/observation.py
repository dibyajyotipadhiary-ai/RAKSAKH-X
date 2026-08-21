"""
app/schemas/observation.py — Pydantic schemas for Observation entities.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Literal, Optional


from pydantic import BaseModel, Field

ObservationStatusEnum = Literal["pending", "verified", "rejected"]


class ObservationBase(BaseModel):
    hazard_id: Optional[str] = None
    type: Optional[str] = "telemetry"
    source_name: str = Field(..., min_length=2, max_length=200)
    source_type: str = Field(..., min_length=2, max_length=50)
    sensor_id: Optional[str] = None
    reliability_score: Optional[float] = Field(None, ge=0, le=100)
    parameter: str = Field(..., min_length=2, max_length=100)
    value: Optional[Any] = None
    unit: Optional[str] = None

    status: ObservationStatusEnum = "pending"
    notes: Optional[str] = None
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    location_name: Optional[str] = None
    observed_at: Optional[datetime] = None



class ObservationCreate(ObservationBase):
    pass


class ObservationUpdate(BaseModel):
    status: Optional[ObservationStatusEnum] = None
    value: Optional[float] = None
    notes: Optional[str] = None


class ObservationResponse(ObservationBase):
    id: str
    created_at: datetime

    model_config = {"from_attributes": True}
