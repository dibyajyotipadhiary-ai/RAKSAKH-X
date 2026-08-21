"""
app/models/evidence.py — Evidence files/links supporting hazard records.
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
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class Evidence(Base):
    __tablename__ = "evidence"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    hazard_id: Optional[str] = Column(
        UUID(as_uuid=False),
        ForeignKey("hazards.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )

    # Source info
    source_name: str = Column(String(200), nullable=False)
    source_type: str = Column(
        String(50), nullable=False
    )  # IMD Radar, CWC Telemetry, ISRO Satellite, NCS Sensor, Crowd Signal, FIRMS Fire

    # Evidence content
    snippet: Optional[str] = Column(Text, nullable=True)
    url: Optional[str] = Column(String(2048), nullable=True)
    file_path: Optional[str] = Column(String(1024), nullable=True)

    # Confidence contribution
    confidence_contribution: Optional[float] = Column(Float, nullable=True)

    # Verification status
    status: str = Column(
        String(30), nullable=False, default="pending", index=True
    )  # pending, verified, corroborated

    timestamp: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    created_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<Evidence id={self.id} source={self.source_name} hazard={self.hazard_id}>"
