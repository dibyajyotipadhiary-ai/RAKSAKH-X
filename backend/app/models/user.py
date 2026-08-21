"""
app/models/user.py — Application user profile linked to Supabase Auth UID.
New table created via Alembic migration.
Authentication is handled by Supabase Auth — this table stores extended profile.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column,
    DateTime,
    String,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        comment="Matches Supabase Auth UID",
    )

    name: str = Column(String(300), nullable=False)
    email: str = Column(String(300), nullable=False, unique=True, index=True)

    # Role within the platform
    role: str = Column(
        String(30), nullable=False, default="public", index=True
    )  # admin, analyst, field_officer, authority, public

    # Profile
    password_hash: Optional[str] = Column(String(500), nullable=True)
    avatar_url: Optional[str] = Column(String(2048), nullable=True)
    phone: Optional[str] = Column(String(30), nullable=True)
    organisation: Optional[str] = Column(String(300), nullable=True)

    # Location context for filtering
    state: Optional[str] = Column(String(200), nullable=True, index=True)
    district: Optional[str] = Column(String(200), nullable=True)

    # Timestamps
    joined_at: datetime = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    last_active_at: datetime = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email} role={self.role}>"
