"""
app/schemas/evidence.py — Pydantic schemas for Evidence entities.
"""
from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

EvidenceStatusEnum = Literal["pending", "verified", "corroborated"]


class EvidenceBase(BaseModel):
    hazard_id: Optional[str] = None
    source_name: str = Field(..., min_length=2, max_length=200)
    source_type: str = Field(..., min_length=2, max_length=50)
    snippet: Optional[str] = None
    url: Optional[str] = None
    confidence_contribution: Optional[float] = Field(None, ge=0, le=100)
    status: EvidenceStatusEnum = "pending"


class EvidenceCreate(EvidenceBase):
    pass


class EvidenceUpdate(BaseModel):
    status: Optional[EvidenceStatusEnum] = None
    confidence_contribution: Optional[float] = None
    snippet: Optional[str] = None


class EvidenceResponse(EvidenceBase):
    id: str
    timestamp: datetime
    created_at: datetime

    model_config = {"from_attributes": True}
