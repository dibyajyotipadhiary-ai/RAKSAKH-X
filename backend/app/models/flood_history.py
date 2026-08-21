"""
app/models/flood_history.py — Database model for Historical Flood Incidents & Photo Evidence.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    Index,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class FloodHistory(Base):
    __tablename__ = "flood_history"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    event_name: str = Column(String(255), nullable=False)
    event_type: str = Column(String(50), nullable=False, index=True)  # river_flood, urban_flood, flash_flood, coastal_flood, dam_release, gloff
    country: str = Column(String(100), nullable=False, default="India", index=True)
    state: str = Column(String(100), nullable=False, index=True)
    district: str = Column(String(100), nullable=False, index=True)
    city: Optional[str] = Column(String(100), nullable=True)

    latitude: Optional[float] = Column(Float, nullable=True, index=True)
    longitude: Optional[float] = Column(Float, nullable=True, index=True)
    location_precision: str = Column(String(50), nullable=False, default="District level")  # Exact, Locality, District level, Riparian Basin

    event_date: datetime = Column(DateTime(timezone=True), nullable=False, index=True)
    end_date: Optional[datetime] = Column(DateTime(timezone=True), nullable=True)
    duration_days: Optional[int] = Column(Integer, nullable=True)

    severity: str = Column(String(20), nullable=False, index=True)  # critical, high, moderate, low
    cause: str = Column(String(255), nullable=False)
    description: str = Column(Text, nullable=False)

    affected_population: Optional[int] = Column(Integer, nullable=True)
    rainfall_mm: Optional[float] = Column(Float, nullable=True)
    rainfall_details: Optional[str] = Column(String(500), nullable=True)
    river_name: Optional[str] = Column(String(150), nullable=True)
    river_level_m: Optional[float] = Column(Float, nullable=True)
    river_gauge_details: Optional[str] = Column(String(500), nullable=True)

    infrastructure_impact: Optional[str] = Column(Text, nullable=True)
    evacuation_details: Optional[str] = Column(Text, nullable=True)
    government_response: Optional[str] = Column(Text, nullable=True)

    source: str = Column(String(255), nullable=False)
    source_url: Optional[str] = Column(String(2048), nullable=True)
    image_url: Optional[str] = Column(String(1024), nullable=True)
    image_credit: Optional[str] = Column(String(255), nullable=True)
    verification_status: str = Column(String(30), nullable=False, default="VERIFIED", index=True)  # VERIFIED, PARTIALLY VERIFIED, UNVERIFIED
    confidence_score: float = Column(Float, nullable=False, default=95.0)

    created_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )

    __table_args__ = (
        Index("ix_flood_history_geo", "latitude", "longitude"),
        Index("ix_flood_history_state_date", "state", "event_date"),
    )

    def __repr__(self) -> str:
        return f"<FloodHistory id={self.id} event={self.event_name} state={self.state}>"
