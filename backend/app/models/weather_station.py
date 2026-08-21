"""
app/models/weather_station.py — Persistent IMD & AWS Meteorological Observations.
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


class WeatherObservation(Base):
    __tablename__ = "weather_observations"

    id: str = Column(String(100), primary_key=True)
    city_name: str = Column(String(200), nullable=False, index=True)
    state: str = Column(String(200), nullable=False, index=True)
    latitude: float = Column(Float, nullable=False)
    longitude: float = Column(Float, nullable=False)

    temperature_c: float = Column(Float, nullable=False)
    apparent_temp_c: Optional[float] = Column(Float, nullable=True)
    humidity_pct: int = Column(Integer, nullable=False)
    wind_speed_kmh: float = Column(Float, nullable=False)
    wind_direction_deg: Optional[float] = Column(Float, nullable=True)
    wind_cardinal: Optional[str] = Column(String(10), nullable=True)
    pressure_hpa: Optional[float] = Column(Float, nullable=True)
    precipitation_mm: Optional[float] = Column(Float, nullable=True)
    uv_index: Optional[float] = Column(Float, nullable=True)
    air_quality_aqi: Optional[int] = Column(Integer, nullable=True)
    condition_text: str = Column(String(100), nullable=False)
    warning_level: str = Column(String(20), nullable=False, default="low", index=True)
    source: str = Column(String(100), nullable=False, default="IMD / Open-Meteo Grid")

    observed_at: datetime = Column(DateTime(timezone=True), nullable=False, index=True)
    created_at: datetime = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    __table_args__ = (
        Index("ix_weather_state_city", "state", "city_name"),
        Index("ix_weather_lat_lng", "latitude", "longitude"),
        Index("ix_weather_observed_at_desc", observed_at.desc()),
    )
