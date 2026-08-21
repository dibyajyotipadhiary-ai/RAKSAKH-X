"""
app/models/alert.py — Processed alert aggregations derived from hazard events.
New table — created via Alembic migration.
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
    Integer,
    JSON,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # ── Link to source hazard ─────────────────────────────────────────────────
    hazard_id: Optional[str] = Column(
        UUID(as_uuid=False),
        ForeignKey("hazards.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # ── Core fields ───────────────────────────────────────────────────────────
    title: str = Column(String(500), nullable=False)
    summary: Optional[str] = Column(Text, nullable=True)
    hazard_type: str = Column(String(50), nullable=False, index=True)
    severity: str = Column(String(20), nullable=False, index=True)
    status: str = Column(String(30), nullable=False, default="active", index=True)

    # ── Issuing authority ─────────────────────────────────────────────────────
    issued_by: str = Column(String(200), nullable=False, default="India Hazard Intelligence")
    state: Optional[str] = Column(String(200), nullable=True, index=True)
    district: Optional[str] = Column(String(200), nullable=True)

    # ── Confidence ────────────────────────────────────────────────────────────
    confidence_score: Optional[float] = Column(Float, nullable=True)
    confidence_breakdown: Optional[dict] = Column(JSON, nullable=True)

    # ── Population impact ─────────────────────────────────────────────────────
    affected_population_raw: Optional[int] = Column(Integer, nullable=True)
    affected_radius_km: Optional[float] = Column(Float, nullable=True)

    # ── Coordinates ───────────────────────────────────────────────────────────
    latitude: Optional[float] = Column(Float, nullable=True)
    longitude: Optional[float] = Column(Float, nullable=True)

    # ── Actions / Instructions ────────────────────────────────────────────────
    primary_action: Optional[str] = Column(Text, nullable=True)
    role_actions: Optional[dict] = Column(JSON, nullable=True)

    # ── Source Tracking & Ingestion ───────────────────────────────────────────
    source: str = Column(String(50), nullable=True, default="manual", index=True)
    source_event_id: Optional[str] = Column(String(100), nullable=True, index=True)
    source_url: Optional[str] = Column(String(2048), nullable=True)
    source_updated_at: Optional[datetime] = Column(
        DateTime(timezone=True), nullable=True
    )
    ingested_at: Optional[datetime] = Column(
        DateTime(timezone=True), nullable=True, server_default=func.now()
    )

    # ── Timestamps ────────────────────────────────────────────────────────────
    issued_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Optional[datetime] = Column(
        DateTime(timezone=True), nullable=True, onupdate=func.now()
    )
    expires_at: Optional[datetime] = Column(
        DateTime(timezone=True), nullable=True
    )
    created_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<Alert id={self.id} hazard_type={self.hazard_type} severity={self.severity} source={self.source}>"

