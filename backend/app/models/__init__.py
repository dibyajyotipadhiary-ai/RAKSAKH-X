"""
app/models/__init__.py — Re-export all models so Alembic sees them.
"""
from app.models.hazard import Hazard
from app.models.crowd_report import CrowdReport
from app.models.alert import Alert
from app.models.observation import Observation
from app.models.infrastructure import Infrastructure
from app.models.evidence import Evidence
from app.models.notification import Notification
from app.models.audit_log import AuditLog
from app.models.user import User
from app.models.flood_history import FloodHistory
from app.models.weather_station import WeatherObservation
from app.models.river_station import RiverObservation
from app.models.seismic_event import SeismicEvent
from app.models.fire_cluster import FireCluster

__all__ = [
    "Hazard",
    "CrowdReport",
    "Alert",
    "Observation",
    "Infrastructure",
    "Evidence",
    "Notification",
    "AuditLog",
    "User",
    "FloodHistory",
    "WeatherObservation",
    "RiverObservation",
    "SeismicEvent",
    "FireCluster",
]
