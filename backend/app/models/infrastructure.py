"""
app/models/infrastructure.py — Critical infrastructure assets.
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
    Integer,
    String,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class Infrastructure(Base):
    __tablename__ = "infrastructure"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    name: str = Column(String(300), nullable=False, index=True)
    type: str = Column(
        String(50), nullable=False, index=True
    )  # hospital, shelter, dam, power, transport, telecom

    # Location
    state: Optional[str] = Column(String(200), nullable=True, index=True)
    district: Optional[str] = Column(String(200), nullable=True)
    address: Optional[str] = Column(String(500), nullable=True)
    latitude: Optional[float] = Column(Float, nullable=True)
    longitude: Optional[float] = Column(Float, nullable=True)

    # Status
    status: str = Column(
        String(30), nullable=False, default="operational", index=True
    )  # operational, degraded, offline, unknown

    # Capacity
    capacity: Optional[int] = Column(Integer, nullable=True)
    current_occupancy: Optional[int] = Column(Integer, nullable=True)
    contact_number: Optional[str] = Column(String(30), nullable=True)

    last_updated: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    created_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<Infrastructure id={self.id} name={self.name} type={self.type}>"
