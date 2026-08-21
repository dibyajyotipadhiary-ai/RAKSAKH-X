"""
app/ingestion — Real-time Incident Ingestion Subsystem for India Hazard Intelligence.
"""
from app.ingestion.base import BaseSourceAdapter, IngestionResult, RawIncident
from app.ingestion.gdacs import GDACSSourceAdapter
from app.ingestion.nasa_eonet import NASAEONETSourceAdapter
from app.ingestion.open_meteo import OpenMeteoSevereWeatherAdapter
from app.ingestion.runner import IngestionRunner, ingestion_runner
from app.ingestion.scheduler import IngestionScheduler, ingestion_scheduler
from app.ingestion.status import IngestionStatusTracker, ingestion_status
from app.ingestion.usgs import USGSSourceAdapter

__all__ = [
    "BaseSourceAdapter",
    "RawIncident",
    "IngestionResult",
    "IngestionRunner",
    "ingestion_runner",
    "IngestionScheduler",
    "ingestion_scheduler",
    "IngestionStatusTracker",
    "ingestion_status",
    "USGSSourceAdapter",
    "NASAEONETSourceAdapter",
    "GDACSSourceAdapter",
    "OpenMeteoSevereWeatherAdapter",
]

