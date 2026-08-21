"""
app/models/hazard.py — SQLAlchemy ORM model for the existing `hazards` table.

CE-2 fix (2026-08-17):
The actual Supabase hazards table (inspected 2026-08-17) has:
  - `location`      — geography type (topology.geography, PostGIS), with GIST index
  - `affected_area` — geography type (topology.geography, PostGIS), with GIST index
  - NO `geom` column — the phantom `geom` column in the old ORM is removed.

GeoAlchemy2 Geography mapping generates ST_AsBinary() in SELECT queries,
which fails against Supabase's geography columns (topology.geography schema).

`location` and `affected_area` are mapped using `column_property` with deferred
loading so they are excluded from normal SELECT queries. The raw lat/lng float
columns are used instead for spatial filtering.

PostGIS radius queries in hazard_service.py use ST_DWithin on lat/lng via
ST_MakePoint() and do NOT read these columns through the ORM.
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
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import column_property

from app.core.database import Base


class Hazard(Base):
    """
    Maps to the existing `hazards` table in Supabase PostgreSQL.
    This table was NOT created by Alembic — it is managed externally.
    Alembic is only used for additive migrations on backend-owned tables.
    """

    __tablename__ = "hazards"
    __allow_unmapped__ = True  # Required for legacy annotation style

    id = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    type = Column(String(50), nullable=False, index=True)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)

    # ── Status / Classification ───────────────────────────────────────────────
    severity = Column(String(20), nullable=False, index=True)
    confidence = Column(Numeric(5, 2), nullable=True)
    status = Column(String(30), nullable=False, default="active", index=True)

    # ── Geography ─────────────────────────────────────────────────────────────
    # Raw lat/lng floats — used for PostGIS radius queries via ST_MakePoint()
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    # `location` and `affected_area` are PostGIS geography columns (topology.geography)
    # in the actual DB. We intentionally do NOT map them via GeoAlchemy2 to avoid
    # ST_AsBinary() SELECT errors. These columns are excluded from all ORM queries.
    # Spatial filtering uses lat/lng via ST_MakePoint() in raw SQL expressions.
    # CE-2: do NOT add a `geom` column — the DB already uses `location` as its
    # PostGIS geometry column with GIST indexes.

    affected_area_km2 = Column(Numeric(12, 4), nullable=True)
    estimated_population = Column(Integer, nullable=True)

    # ── Timestamps ────────────────────────────────────────────────────────────
    detected_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(
        DateTime(timezone=True),
        nullable=True,
        onupdate=func.now(),
    )
    resolved_at = Column(DateTime(timezone=True), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(
        DateTime(timezone=True),
        nullable=True,
        server_default=func.now(),
    )

    def __repr__(self) -> str:
        return f"<Hazard id={self.id} type={self.type} severity={self.severity}>"
