"""
alembic/versions/002_add_incident_ingestion_fields.py

Add source tracking and deduplication fields to alerts table:
- source (VARCHAR(50), default 'seed')
- source_event_id (VARCHAR(100))
- source_url (VARCHAR(2048))
- source_updated_at (TIMESTAMP WITH TIME ZONE)
- ingested_at (TIMESTAMP WITH TIME ZONE)
- Index on (source, source_event_id)

Revision ID: 002_ingestion
Revises: 001_initial
Create Date: 2026-08-20
"""
from __future__ import annotations

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers
revision: str = "002_ingestion"
down_revision: Union[str, None] = "001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add source tracking columns to alerts table
    op.add_column(
        "alerts",
        sa.Column("source", sa.String(50), nullable=True, server_default="seed"),
    )
    op.add_column(
        "alerts",
        sa.Column("source_event_id", sa.String(100), nullable=True),
    )
    op.add_column(
        "alerts",
        sa.Column("source_url", sa.String(2048), nullable=True),
    )
    op.add_column(
        "alerts",
        sa.Column("source_updated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "alerts",
        sa.Column("ingested_at", sa.DateTime(timezone=True), nullable=True),
    )

    # Create index for fast deduplication lookups by source + source_event_id
    op.create_index(
        "ix_alerts_source_event_id",
        "alerts",
        ["source", "source_event_id"],
        unique=False,
    )
    op.create_index(
        "ix_alerts_source",
        "alerts",
        ["source"],
    )


def downgrade() -> None:
    op.drop_index("ix_alerts_source", table_name="alerts")
    op.drop_index("ix_alerts_source_event_id", table_name="alerts")
    op.drop_column("alerts", "ingested_at")
    op.drop_column("alerts", "source_updated_at")
    op.drop_column("alerts", "source_url")
    op.drop_column("alerts", "source_event_id")
    op.drop_column("alerts", "source")
