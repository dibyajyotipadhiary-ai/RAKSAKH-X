"""
app/models/observation.py — Scientific sensor/gauge observations.
New table created via Alembic migration.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    JSON,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class Observation(Base):
    __tablename__ = "observations"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    hazard_id: Optional[str] = Column(
        UUID(as_uuid=False),
        ForeignKey("hazards.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # Source metadata
    type: Optional[str] = Column(String(100), nullable=True, default="telemetry")
    source_name: str = Column(String(200), nullable=False)
    source_type: str = Column(String(50), nullable=False, index=True)  # weather, river, seismic, satellite, sensor, crowd, government, infrastructure
    sensor_id: Optional[str] = Column(String(100), nullable=True)
    reliability_score: Optional[float] = Column(Float, nullable=True)


    # Measurement
    parameter: str = Column(String(100), nullable=False)  # e.g. "river_level", "wind_speed"
    value: Optional[dict] = Column(JSON, nullable=True)
    unit: Optional[str] = Column(String(30), nullable=True)

    raw_data: Optional[dict] = Column(JSON, nullable=True)

    # Status
    status: str = Column(String(30), nullable=False, default="pending", index=True)
    notes: Optional[str] = Column(Text, nullable=True)

    # Location
    latitude: Optional[float] = Column(Float, nullable=True)
    longitude: Optional[float] = Column(Float, nullable=True)
    location_name: Optional[str] = Column(String(300), nullable=True)

    observed_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    created_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<Observation id={self.id} source={self.source_name} param={self.parameter}>"
