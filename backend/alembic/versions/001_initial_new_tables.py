"""
alembic/versions/001_initial_new_tables.py

Initial migration — creates all NEW tables.

IMPORTANT: `hazards` and `crowd_reports` already exist in Supabase PostgreSQL.
This migration only creates tables that do NOT yet exist.

Review the `upgrade()` and `downgrade()` functions before applying.

Revision ID: 001_initial
Revises: 
Create Date: 2026-08-16

"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import UUID

# revision identifiers
revision: str = "001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """
    Create new tables:
    - alerts
    - observations
    - infrastructure
    - evidence
    - notifications
    - audit_logs
    - users

    Tables NOT created here (already exist): hazards, crowd_reports
    """

    # ── users ─────────────────────────────────────────────────────────────────
    op.create_table(
        "users",
        sa.Column("id", UUID(as_uuid=False), primary_key=True, comment="Matches Supabase Auth UID"),
        sa.Column("name", sa.String(300), nullable=False),
        sa.Column("email", sa.String(300), nullable=False, unique=True),
        sa.Column("role", sa.String(30), nullable=False, server_default="public"),
        sa.Column("avatar_url", sa.String(2048), nullable=True),
        sa.Column("phone", sa.String(30), nullable=True),
        sa.Column("organisation", sa.String(300), nullable=True),
        sa.Column("state", sa.String(200), nullable=True),
        sa.Column("district", sa.String(200), nullable=True),
        sa.Column("joined_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("last_active_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_users_email", "users", ["email"])
    op.create_index("ix_users_role", "users", ["role"])
    op.create_index("ix_users_state", "users", ["state"])

    # ── alerts ────────────────────────────────────────────────────────────────
    op.create_table(
        "alerts",
        sa.Column("id", UUID(as_uuid=False), primary_key=True),
        sa.Column("hazard_id", UUID(as_uuid=False), sa.ForeignKey("hazards.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title", sa.String(500), nullable=False),
        sa.Column("summary", sa.Text, nullable=True),
        sa.Column("hazard_type", sa.String(50), nullable=False),
        sa.Column("severity", sa.String(20), nullable=False),
        sa.Column("status", sa.String(30), nullable=False, server_default="active"),
        sa.Column("issued_by", sa.String(200), nullable=False, server_default="India Hazard Intelligence"),
        sa.Column("state", sa.String(200), nullable=True),
        sa.Column("district", sa.String(200), nullable=True),
        sa.Column("confidence_score", sa.Float, nullable=True),
        sa.Column("confidence_breakdown", sa.JSON, nullable=True),
        sa.Column("affected_population_raw", sa.Integer, nullable=True),
        sa.Column("affected_radius_km", sa.Float, nullable=True),
        sa.Column("latitude", sa.Float, nullable=True),
        sa.Column("longitude", sa.Float, nullable=True),
        sa.Column("primary_action", sa.Text, nullable=True),
        sa.Column("role_actions", sa.JSON, nullable=True),
        sa.Column("issued_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_alerts_hazard_type", "alerts", ["hazard_type"])
    op.create_index("ix_alerts_severity", "alerts", ["severity"])
    op.create_index("ix_alerts_status", "alerts", ["status"])
    op.create_index("ix_alerts_state", "alerts", ["state"])

    # ── observations ──────────────────────────────────────────────────────────
    op.create_table(
        "observations",
        sa.Column("id", UUID(as_uuid=False), primary_key=True),
        sa.Column("hazard_id", UUID(as_uuid=False), sa.ForeignKey("hazards.id", ondelete="SET NULL"), nullable=True),
        sa.Column("source_name", sa.String(200), nullable=False),
        sa.Column("source_type", sa.String(50), nullable=False),
        sa.Column("sensor_id", sa.String(100), nullable=True),
        sa.Column("parameter", sa.String(100), nullable=False),
        sa.Column("value", sa.Float, nullable=True),
        sa.Column("unit", sa.String(30), nullable=True),
        sa.Column("raw_data", sa.JSON, nullable=True),
        sa.Column("status", sa.String(30), nullable=False, server_default="pending"),
        sa.Column("notes", sa.Text, nullable=True),
        sa.Column("latitude", sa.Float, nullable=True),
        sa.Column("longitude", sa.Float, nullable=True),
        sa.Column("location_name", sa.String(300), nullable=True),
        sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_observations_source_type", "observations", ["source_type"])
    op.create_index("ix_observations_status", "observations", ["status"])

    # ── infrastructure ────────────────────────────────────────────────────────
    op.create_table(
        "infrastructure",
        sa.Column("id", UUID(as_uuid=False), primary_key=True),
        sa.Column("name", sa.String(300), nullable=False),
        sa.Column("type", sa.String(50), nullable=False),
        sa.Column("state", sa.String(200), nullable=True),
        sa.Column("district", sa.String(200), nullable=True),
        sa.Column("address", sa.String(500), nullable=True),
        sa.Column("latitude", sa.Float, nullable=True),
        sa.Column("longitude", sa.Float, nullable=True),
        sa.Column("status", sa.String(30), nullable=False, server_default="operational"),
        sa.Column("capacity", sa.Integer, nullable=True),
        sa.Column("current_occupancy", sa.Integer, nullable=True),
        sa.Column("contact_number", sa.String(30), nullable=True),
        sa.Column("last_updated", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_infrastructure_type", "infrastructure", ["type"])
    op.create_index("ix_infrastructure_state", "infrastructure", ["state"])
    op.create_index("ix_infrastructure_status", "infrastructure", ["status"])

    # ── evidence ──────────────────────────────────────────────────────────────
    op.create_table(
        "evidence",
        sa.Column("id", UUID(as_uuid=False), primary_key=True),
        sa.Column("hazard_id", UUID(as_uuid=False), sa.ForeignKey("hazards.id", ondelete="CASCADE"), nullable=True),
        sa.Column("source_name", sa.String(200), nullable=False),
        sa.Column("source_type", sa.String(50), nullable=False),
        sa.Column("snippet", sa.Text, nullable=True),
        sa.Column("url", sa.String(2048), nullable=True),
        sa.Column("file_path", sa.String(1024), nullable=True),
        sa.Column("confidence_contribution", sa.Float, nullable=True),
        sa.Column("status", sa.String(30), nullable=False, server_default="pending"),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_evidence_hazard_id", "evidence", ["hazard_id"])
    op.create_index("ix_evidence_status", "evidence", ["status"])

    # ── notifications ─────────────────────────────────────────────────────────
    op.create_table(
        "notifications",
        sa.Column("id", UUID(as_uuid=False), primary_key=True),
        sa.Column("user_id", UUID(as_uuid=False), nullable=True),
        sa.Column("target_role", sa.String(50), nullable=True),
        sa.Column("target_state", sa.String(200), nullable=True),
        sa.Column("title", sa.String(300), nullable=False),
        sa.Column("message", sa.Text, nullable=False),
        sa.Column("type", sa.String(30), nullable=False, server_default="info"),
        sa.Column("related_hazard_id", UUID(as_uuid=False), nullable=True),
        sa.Column("related_alert_id", UUID(as_uuid=False), nullable=True),
        sa.Column("is_read", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("metadata", sa.JSON, nullable=True),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("read_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_notifications_user_id", "notifications", ["user_id"])
    op.create_index("ix_notifications_type", "notifications", ["type"])

    # ── audit_logs ────────────────────────────────────────────────────────────
    op.create_table(
        "audit_logs",
        sa.Column("id", UUID(as_uuid=False), primary_key=True),
        sa.Column("actor_id", sa.String(200), nullable=True),
        sa.Column("actor_role", sa.String(50), nullable=True),
        sa.Column("actor_email", sa.String(300), nullable=True),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("entity_type", sa.String(50), nullable=False),
        sa.Column("entity_id", sa.String(200), nullable=False),
        sa.Column("previous_state", sa.JSON, nullable=True),
        sa.Column("new_state", sa.JSON, nullable=True),
        sa.Column("notes", sa.Text, nullable=True),
        sa.Column("ip_address", sa.String(45), nullable=True),
        sa.Column("user_agent", sa.String(500), nullable=True),
        sa.Column("performed_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"])
    op.create_index("ix_audit_logs_entity_type", "audit_logs", ["entity_type"])
    op.create_index("ix_audit_logs_entity_id", "audit_logs", ["entity_id"])
    op.create_index("ix_audit_logs_performed_at", "audit_logs", ["performed_at"])


def downgrade() -> None:
    """Drop all tables created in this migration."""
    op.drop_table("audit_logs")
    op.drop_table("notifications")
    op.drop_table("evidence")
    op.drop_table("infrastructure")
    op.drop_table("observations")
    op.drop_table("alerts")
    op.drop_table("users")
