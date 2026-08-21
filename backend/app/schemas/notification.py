"""
app/schemas/notification.py — Pydantic schemas for Notification entities.

CE-1 fix (2026-08-17): Updated to match the actual Supabase notifications table schema:
    id, user_id, alert_id, title, message, type, is_read, created_at

Removed phantom columns (target_role, target_state, related_hazard_id, sent_at, metadata/extra_data)
that existed in neither the DB nor the applied migration schema.
"""
from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

NotificationTypeEnum = Literal["alert", "info", "warning", "critical", "system_warning"]


class NotificationBase(BaseModel):
    user_id: str = Field(..., description="Target user UUID (required)")
    alert_id: Optional[str] = None
    title: str = Field(..., min_length=2, max_length=300)
    message: Optional[str] = Field(None, min_length=1)
    type: Optional[NotificationTypeEnum] = "system_warning"


class NotificationCreate(NotificationBase):
    pass


class NotificationUpdate(BaseModel):
    is_read: Optional[bool] = None


class NotificationResponse(NotificationBase):
    id: str
    is_read: Optional[bool] = False
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
