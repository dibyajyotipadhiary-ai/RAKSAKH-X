"""
app/models/seismic_event.py — Persistent USGS & NCS Earthquake Solutions.
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    Index,
    String,
    func,
)
from app.core.database import Base


class SeismicEvent(Base):
    __tablename__ = "seismic_events"

    id: str = Column(String(100), primary_key=True)
    event_id: str = Column(String(100), nullable=False, unique=True, index=True)
    title: str = Column(String(300), nullable=False)
    magnitude: float = Column(Float, nullable=False, index=True)
    depth_km: float = Column(Float, nullable=False)
    latitude: float = Column(Float, nullable=False)
    longitude: float = Column(Float, nullable=False)
    region: str = Column(String(200), nullable=False, index=True)
    state: Optional[str] = Column(String(100), nullable=True, index=True)
    severity: str = Column(String(20), nullable=False, default="LOW", index=True)  # LOW, MEDIUM, HIGH, CRITICAL
    source: str = Column(String(100), nullable=False, default="USGS / NCS Broadband Ingestion")

    event_time: datetime = Column(DateTime(timezone=True), nullable=False, index=True)
    created_at: datetime = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    __table_args__ = (
        Index("ix_seismic_lat_lng", "latitude", "longitude"),
        Index("ix_seismic_magnitude_desc", magnitude.desc()),
        Index("ix_seismic_event_time_desc", event_time.desc()),
    )
