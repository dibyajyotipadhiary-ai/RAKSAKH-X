"""
app/models/crowd_report.py — SQLAlchemy ORM model for the existing
`crowd_reports` table in Supabase PostgreSQL.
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
    JSON,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class CrowdReport(Base):
    """
    Maps to the existing `crowd_reports` table.
    Not created by Alembic — already exists in Supabase PostgreSQL.
    """

    __tablename__ = "crowd_reports"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )

    # ── Content ───────────────────────────────────────────────────────────────
    title: Optional[str] = Column(String(500), nullable=True)
    description: Optional[str] = Column(Text, nullable=True)
    category: str = Column(String(50), nullable=False, index=True)
    severity: str = Column(String(20), nullable=False, index=True)
    status: str = Column(
        String(30), nullable=False, default="pending", index=True
    )

    # ── Location ──────────────────────────────────────────────────────────────
    location: Optional[str] = Column(String(500), nullable=True)
    district: Optional[str] = Column(String(200), nullable=True)
    state: Optional[str] = Column(String(200), nullable=True, index=True)
    latitude: Optional[float] = Column(Float, nullable=True)
    longitude: Optional[float] = Column(Float, nullable=True)

    # ── Reporter ──────────────────────────────────────────────────────────────
    reporter_name: Optional[str] = Column(String(200), nullable=True)
    reporter_phone: Optional[str] = Column(String(30), nullable=True)
    reporter_role: Optional[str] = Column(String(100), nullable=True)
    reporter_reliability_pct: Optional[int] = Column(Integer, nullable=True)

    # ── Verification ──────────────────────────────────────────────────────────
    confidence_score: Optional[int] = Column(Integer, nullable=True)

    # ── Engagement ────────────────────────────────────────────────────────────
    upvotes: int = Column(Integer, nullable=False, default=0)

    # ── Media ─────────────────────────────────────────────────────────────────
    media: Optional[list] = Column(JSON, nullable=True)

    # ── Timestamps ────────────────────────────────────────────────────────────
    created_at: datetime = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Optional[datetime] = Column(
        DateTime(timezone=True),
        nullable=True,
        onupdate=func.now(),
    )

    def __repr__(self) -> str:
        return (
            f"<CrowdReport id={self.id} category={self.category} "
            f"severity={self.severity} status={self.status}>"
        )
