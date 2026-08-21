"""
app/models/river_station.py — Persistent CWC River Gauge Observations.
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


class RiverObservation(Base):
    __tablename__ = "river_observations"

    id: str = Column(String(100), primary_key=True)
    station_id: str = Column(String(50), nullable=False, index=True)
    station_name: str = Column(String(200), nullable=False)
    river_name: str = Column(String(200), nullable=False, index=True)
    basin_name: Optional[str] = Column(String(200), nullable=True)
    state: str = Column(String(200), nullable=False, index=True)
    district: Optional[str] = Column(String(200), nullable=True)
    latitude: float = Column(Float, nullable=False)
    longitude: float = Column(Float, nullable=False)

    water_level_m: float = Column(Float, nullable=False)
    warning_level_m: float = Column(Float, nullable=False)
    danger_level_m: float = Column(Float, nullable=False)
    hfl_m: Optional[float] = Column(Float, nullable=True)  # Highest Flood Level
    discharge_cumec: Optional[float] = Column(Float, nullable=True)
    trend: str = Column(String(20), nullable=False, default="steady")  # rising, falling, steady
    status: str = Column(String(30), nullable=False, default="NORMAL", index=True)  # NORMAL, WARNING, DANGER, CRITICAL
    source: str = Column(String(100), nullable=False, default="CWC Hydro-Meteorological Ingestion")

    observed_at: datetime = Column(DateTime(timezone=True), nullable=False, index=True)
    created_at: datetime = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    __table_args__ = (
        Index("ix_river_state_river", "state", "river_name"),
        Index("ix_river_lat_lng", "latitude", "longitude"),
        Index("ix_river_status", "status"),
        Index("ix_river_observed_at_desc", observed_at.desc()),
    )
