"""
alembic/env.py — Alembic migration environment configuration.
Reads DATABASE_URL from .env to avoid hardcoding credentials.

IMPORTANT:
- The `hazards` and `crowd_reports` tables ALREADY EXIST in Supabase PostgreSQL.
- Alembic is configured with `include_schemas` off and `compare_type=True`.
- When running `alembic revision --autogenerate`, it will detect new tables
  (alerts, observations, infrastructure, evidence, notifications, audit_logs, users)
  but should NOT recreate existing tables.
- Always review the generated migration before applying it!
"""
from __future__ import annotations

import asyncio
import os
import sys
from logging.config import fileConfig

from alembic import context
from dotenv import load_dotenv
from sqlalchemy import pool, text
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

# ── Ensure `app` package is importable from backend/ ─────────────────────────
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))

# ── Import all models so Alembic can detect them ─────────────────────────────
from app.core.database import Base  # noqa: E402
import app.models  # noqa: F401, E402 — side-effect: registers all models

# ── Alembic config ────────────────────────────────────────────────────────────
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Override the sqlalchemy.url from .env
database_url = os.environ.get("DATABASE_URL", "")
if database_url:
    # configparser interprets % as an interpolation prefix — escape it as %%
    config.set_main_option("sqlalchemy.url", database_url.replace("%", "%%"))

target_metadata = Base.metadata

# ── Tables that already exist — do NOT generate DROP/CREATE for these ─────────
# Includes ALL pre-existing Supabase-managed tables discovered in DB inspection
# (2026-08-17). Alembic only manages: alerts, observations, infrastructure,
# evidence, notifications (our version), audit_logs, users.
EXISTING_TABLES = {
    "hazards",           # pre-existing Supabase table with PostGIS geography cols
    "crowd_reports",     # pre-existing Supabase crowd reports table
    "notifications",     # pre-existing Supabase notifications (different schema from ours)
    "profiles",          # Supabase Auth profiles table
    "connection_test",   # Supabase connection test table
    "alert_evidence",    # pre-existing Supabase join table
}


def include_object(object, name, type_, reflected, compare_to):  # noqa: A002
    """
    Filter for autogenerate:
    - Exclude pre-existing Supabase-managed tables (hazards, crowd_reports,
      notifications, profiles, connection_test, alert_evidence) to prevent
      accidental DROP TABLE generation.
    - Include all new application-owned tables.

    CE-5 fix (2026-08-17): first branch now returns False (not True) so that
    Alembic completely ignores pre-existing tables during autogenerate.
    """
    if type_ == "table" and name in EXISTING_TABLES and reflected:
        # The table was created outside Alembic — exclude it from autogenerate
        return False
    return True  # include everything else (our owned tables)


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode (no live DB connection required)."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        include_object=include_object,
    )
    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
        include_object=include_object,
    )
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Run migrations using an async engine (required for asyncpg)."""
    # Use the raw DATABASE_URL directly (avoids configparser %% round-trip issues)
    url = os.environ.get("DATABASE_URL", "")

    # asyncpg cannot run in sync mode for migrations — use sync driver
    # Replace asyncpg with psycopg2 for Alembic runs
    if "+asyncpg" in url:
        url = url.replace("+asyncpg", "+psycopg2")

    from sqlalchemy import create_engine
    engine = create_engine(
        url,
        poolclass=pool.NullPool,
    )
    with engine.connect() as connection:
        do_run_migrations(connection)
    engine.dispose()


def run_migrations_online() -> None:
    """Run migrations with a database connection."""
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
