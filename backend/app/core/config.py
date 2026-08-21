"""
app/core/config.py — Application configuration using pydantic-settings.
Reads from environment variables or .env file.
"""
from __future__ import annotations

from functools import lru_cache
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env", "../backend/.env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── API ───────────────────────────────────────────────────────────────────
    PROJECT_NAME: str = "India Hazard Intelligence API"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = False

    # ── Database ──────────────────────────────────────────────────────────────
    DATABASE_URL: str = (
        "postgresql+asyncpg://postgres:password@localhost:5432/ihi_db"
    )

    # ── Redis ─────────────────────────────────────────────────────────────────
    REDIS_URL: str = "redis://localhost:6379/0"

    # ── Supabase ──────────────────────────────────────────────────────────────
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    # ── CORS ──────────────────────────────────────────────────────────────────
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: str) -> str:
        # Accept comma-separated string; will be split by property below
        return v

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    # ── Security ──────────────────────────────────────────────────────────────
    SECRET_KEY: str = "dev-secret-key-change-in-production"

    # ── Cache TTL (seconds) ───────────────────────────────────────────────────
    HAZARD_CACHE_TTL: int = 300
    CROWD_REPORT_CACHE_TTL: int = 60

    # ── Incident Ingestion ────────────────────────────────────────────────────
    INCIDENT_INGEST_ENABLED: bool = True
    INCIDENT_INGEST_INTERVAL_SECONDS: int = 60
    USGS_FEED_URL: str = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson"
    USGS_FALLBACK_QUERY_URL: str = "https://earthquake.usgs.gov/fdsnws/event/1/query"
    USGS_MIN_MAGNITUDE: float = 2.5

    # ── IMD Weather Integration ───────────────────────────────────────────────
    IMD_API_KEY: str = ""
    IMD_API_BASE_URL: str = ""
    IMD_DATA_FEED_URL: str = ""

    # ── NASA FIRMS Satellite Fire Telemetry ────────────────────────────────────
    NASA_FIRMS_MAP_KEY: str = ""


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

