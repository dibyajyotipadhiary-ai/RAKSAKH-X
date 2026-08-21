"""
app/models/audit_log.py — Append-only audit trail for all entity changes.
New table created via Alembic migration.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Column,
    DateTime,
    JSON,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import UUID

from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: str = Column(
        UUID(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # Who
    actor_id: Optional[str] = Column(String(200), nullable=True, index=True)
    actor_role: Optional[str] = Column(String(50), nullable=True)
    actor_email: Optional[str] = Column(String(300), nullable=True)

    # What
    action: str = Column(
        String(100), nullable=False, index=True
    )  # CREATE, UPDATE, DELETE, UPVOTE, STATUS_CHANGE, etc.

    # Which entity
    entity_type: str = Column(String(50), nullable=False, index=True)  # hazard, crowd_report, alert, etc.
    entity_id: str = Column(String(200), nullable=False, index=True)

    # Detail
    previous_state: Optional[dict] = Column(JSON, nullable=True)
    new_state: Optional[dict] = Column(JSON, nullable=True)
    notes: Optional[str] = Column(Text, nullable=True)

    # Request context
    ip_address: Optional[str] = Column(String(45), nullable=True)
    user_agent: Optional[str] = Column(String(500), nullable=True)

    # When
    performed_at: datetime = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        index=True,
    )

    def __repr__(self) -> str:
        return (
            f"<AuditLog id={self.id} action={self.action} "
            f"entity={self.entity_type}:{self.entity_id}>"
        )
