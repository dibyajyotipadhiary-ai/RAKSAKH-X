"""
app/models/notification.py — SQLAlchemy ORM model for the Supabase-managed `notifications` table.

AUDIT NOTE (CE-1 fix 2026-08-17):
The `notifications` table is a PRE-EXISTING Supabase table, not created by our Alembic
migration 001_initial. The actual DB schema (inspected 2026-08-17) contains:
    id, user_id, alert_id, title, message, type, is_read, created_at

The Alembic migration 001_initial attempted to CREATE TABLE notifications with a different
schema (target_role, sent_at, metadata, etc.) but the Supabase table already existed so
the in-DB schema is the pre-existing one.

This ORM model now matches the ACTUAL database columns exactly.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # Target user (NOT NULL in actual DB)
    user_id: Optional[str] = Column(
        UUID(as_uuid=False), nullable=False, index=True
    )

    # Related alert (nullable)
    alert_id: Optional[str] = Column(
        UUID(as_uuid=False), nullable=True
    )

    # Content
    title: str = Column(String, nullable=False)
    message: Optional[str] = Column(Text, nullable=True)
    type: Optional[str] = Column(
        String(30), nullable=True, default="system_warning", index=True
    )

    # State
    is_read: Optional[bool] = Column(Boolean, nullable=True, default=False)

    # Timestamps
    created_at: Optional[datetime] = Column(
        DateTime(timezone=True), nullable=True, server_default=func.now()
    )

    def __repr__(self) -> str:
        return f"<Notification id={self.id} type={self.type} user={self.user_id}>"
