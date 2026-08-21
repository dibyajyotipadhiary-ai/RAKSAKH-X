"""
app/schemas/__init__.py
"""
from app.schemas.common import ApiResponse, ApiError, PaginatedResponse, Coordinates
from app.schemas.hazard import HazardResponse, HazardCreate, HazardUpdate, HazardFilters
from app.schemas.crowd_report import (
    CrowdReportResponse,
    CrowdReportCreate,
    CrowdReportUpdate,
    UpvoteResponse,
)
from app.schemas.alert import AlertResponse, AlertCreate, AlertUpdate
from app.schemas.observation import ObservationResponse, ObservationCreate, ObservationUpdate
from app.schemas.infrastructure import InfrastructureResponse, InfrastructureCreate, InfrastructureUpdate
from app.schemas.evidence import EvidenceResponse, EvidenceCreate, EvidenceUpdate
from app.schemas.notification import NotificationResponse, NotificationCreate, NotificationUpdate
from app.schemas.weather import WeatherData, WeatherForecastDay, WeatherStationListResponse
from app.schemas.river import RiverStationData, HourlyRiverHistory, RiverStationListResponse
from app.schemas.earthquake import SeismicEventData, NearbyCity, SeismicEventListResponse
from app.schemas.fire import FireClusterData, FireClusterListResponse

__all__ = [
    "ApiResponse", "ApiError", "PaginatedResponse", "Coordinates",
    "HazardResponse", "HazardCreate", "HazardUpdate", "HazardFilters",
    "CrowdReportResponse", "CrowdReportCreate", "CrowdReportUpdate", "UpvoteResponse",
    "AlertResponse", "AlertCreate", "AlertUpdate",
    "ObservationResponse", "ObservationCreate", "ObservationUpdate",
    "InfrastructureResponse", "InfrastructureCreate", "InfrastructureUpdate",
    "EvidenceResponse", "EvidenceCreate", "EvidenceUpdate",
    "NotificationResponse", "NotificationCreate", "NotificationUpdate",
    "WeatherData", "WeatherForecastDay", "WeatherStationListResponse",
    "RiverStationData", "HourlyRiverHistory", "RiverStationListResponse",
    "SeismicEventData", "NearbyCity", "SeismicEventListResponse",
    "FireClusterData", "FireClusterListResponse",
]




