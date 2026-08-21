"""
app/models/fire_cluster.py — Persistent NASA FIRMS / VIIRS Satellite Thermal Telemetry.
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    Index,
    Integer,
    String,
    func,
)
from app.core.database import Base


class FireCluster(Base):
    __tablename__ = "fire_clusters"

    id: str = Column(String(100), primary_key=True)
    location_name: str = Column(String(200), nullable=False, index=True)
    state: str = Column(String(100), nullable=False, index=True)
    district: Optional[str] = Column(String(100), nullable=True)
    latitude: float = Column(Float, nullable=False)
    longitude: float = Column(Float, nullable=False)

    hotspot_count: int = Column(Integer, nullable=False, default=1)
    confidence: str = Column(String(20), nullable=False, default="nominal")  # low, nominal, high
    frp_mw: Optional[float] = Column(Float, nullable=True)  # Fire Radiative Power in MW
    estimated_area_ha: Optional[float] = Column(Float, nullable=True)
    risk_level: str = Column(String(20), nullable=False, default="MEDIUM", index=True)  # LOW, MEDIUM, HIGH, CRITICAL
    satellite: str = Column(String(50), nullable=False, default="SNPP / NOAA-20 VIIRS")
    source: str = Column(String(100), nullable=False, default="NASA FIRMS Near-Real-Time")

    detected_at: datetime = Column(DateTime(timezone=True), nullable=False, index=True)
    created_at: datetime = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    __table_args__ = (
        Index("ix_fire_state_district", "state", "district"),
        Index("ix_fire_lat_lng", "latitude", "longitude"),
        Index("ix_fire_detected_at_desc", detected_at.desc()),
    )
