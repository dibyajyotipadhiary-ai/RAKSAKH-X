"""
app/services/earthquake_service.py — Real Seismic Activity Service integrating USGS Earthquake Hazards GeoJSON API.
"""
from __future__ import annotations

import json
import logging
import math
from datetime import datetime, timezone
from typing import List, Optional

import httpx

from app.core.redis import cache_get, cache_set
from app.schemas.earthquake import NearbyCity, SeismicEventData

logger = logging.getLogger(__name__)

USGS_EARTHQUAKE_URL = "https://earthquake.usgs.gov/fdsnws/event/1/query"
EARTHQUAKE_CACHE_TTL = 300  # 5 minutes cache TTL

# Key Indian Cities for proximity calculation
INDIAN_CITIES = [
    {"name": "Bhubaneswar", "lat": 20.2961, "lng": 85.8245, "state": "Odisha"},
    {"name": "Cuttack", "lat": 20.4625, "lng": 85.8828, "state": "Odisha"},
    {"name": "Balasore", "lat": 21.4934, "lng": 86.9135, "state": "Odisha"},
    {"name": "Berhampur", "lat": 19.3150, "lng": 84.7941, "state": "Odisha"},
    {"name": "Rourkela", "lat": 22.2604, "lng": 84.8536, "state": "Odisha"},
    {"name": "Kolkata", "lat": 22.5726, "lng": 88.3639, "state": "West Bengal"},
    {"name": "Guwahati", "lat": 26.1445, "lng": 91.7362, "state": "Assam"},
    {"name": "New Delhi", "lat": 28.6139, "lng": 77.2090, "state": "Delhi"},
    {"name": "Mumbai", "lat": 19.0760, "lng": 72.8777, "state": "Maharashtra"},
    {"name": "Patna", "lat": 25.5941, "lng": 85.1376, "state": "Bihar"},
]


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate Great Circle distance in km between two lat/lng pairs."""
    r = 6371.0  # Earth's radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c, 1)


class EarthquakeService:
    @staticmethod
    async def get_seismic_events(
        min_magnitude: float = 0.0,
        limit: int = 50,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
        radius_km: Optional[float] = None,
    ) -> List[SeismicEventData]:
        """
        Fetch real earthquake events from USGS GeoJSON API with 5-minute Redis caching.
        """
        cache_key = f"earthquakes:list:{min_magnitude}:{lat}:{lng}:{radius_km}:{limit}"

        # 1. Check Redis Cache
        cached = await cache_get(cache_key)
        if cached:
            try:
                raw_list = json.loads(cached)
                events = [SeismicEventData(**item) for item in raw_list]
                for ev in events:
                    ev.cached = True
                return events
            except Exception as parse_err:
                logger.debug("Failed to parse cached earthquake JSON: %s", parse_err)

        # 2. Query USGS GeoJSON API
        params = {
            "format": "geojson",
            "minmagnitude": min_magnitude if min_magnitude > 0 else 2.5,
            "limit": limit,
            "orderby": "time",
        }

        if lat is not None and lng is not None and radius_km is not None:
            params["latitude"] = lat
            params["longitude"] = lng
            params["maxradiuskm"] = radius_km
        else:
            # Default to South Asia / Indian Region bounding coordinates
            params["minlatitude"] = 5.0
            params["maxlatitude"] = 38.0
            params["minlongitude"] = 68.0
            params["maxlongitude"] = 98.0

        events: List[SeismicEventData] = []

        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.get(USGS_EARTHQUAKE_URL, params=params)
                resp.raise_for_status()
                geojson = resp.json()
                features = geojson.get("features", [])

                for feat in features:
                    props = feat.get("properties", {})
                    geom = feat.get("geometry", {})
                    coords = geom.get("coordinates", [0.0, 0.0, 0.0])

                    event_id = feat.get("id", f"usgs-{props.get('time')}")
                    mag = float(props.get("mag") or 0.0)
                    eq_lng = float(coords[0])
                    eq_lat = float(coords[1])
                    depth = float(coords[2]) if len(coords) > 2 else 10.0
                    place = str(props.get("place") or "South Asia Region")

                    # Extract region/state
                    state_name = "India Region"
                    if "," in place:
                        state_name = place.split(",")[-1].strip()

                    # Calculate severity rating
                    if mag >= 5.0:
                        severity = "critical"
                    elif mag >= 4.0:
                        severity = "high"
                    elif mag >= 3.0:
                        severity = "medium"
                    else:
                        severity = "low"

                    # Estimate affected tremor radius (empirical magnitude scaling)
                    affected_radius = round(max(20.0, math.pow(10, 0.43 * mag - 0.5)), 1)

                    # Event time formatting
                    raw_time_ms = props.get("time") or 0
                    event_dt = datetime.fromtimestamp(raw_time_ms / 1000.0, tz=timezone.utc)
                    formatted_time = event_dt.strftime("%Y-%m-%d %H:%M UTC")

                    # Nearby Cities calculation
                    city_distances = []
                    for c in INDIAN_CITIES:
                        dist = haversine_km(eq_lat, eq_lng, c["lat"], c["lng"])
                        city_distances.append(NearbyCity(name=f"{c['name']}, {c['state']}", distanceKm=dist))
                    city_distances.sort(key=lambda x: x.distanceKm)
                    nearby_cities = city_distances[:3]

                    event_obj = SeismicEventData(
                        id=event_id,
                        magnitude=round(mag, 1),
                        epicenter=place,
                        state=state_name,
                        latitude=eq_lat,
                        longitude=eq_lng,
                        depthKm=round(depth, 1),
                        affectedRadiusKm=affected_radius,
                        severity=severity,
                        timestamp=formatted_time,
                        eventTime=event_dt,
                        nearbyCities=nearby_cities,
                        tsunami=int(props.get("tsunami") or 0),
                        status=str(props.get("status") or "reviewed"),
                        source="USGS Earthquake Hazards Program / NCS",
                        cached=False,
                    )
                    events.append(event_obj)
        except Exception as exc:
            logger.warning("USGS Earthquake API request failed: %s", exc)

        # 3. Cache in Redis
        if events:
            try:
                dumpable = [e.model_dump(mode="json") for e in events]
                await cache_set(cache_key, json.dumps(dumpable), ttl=EARTHQUAKE_CACHE_TTL)
            except Exception as cache_err:
                logger.debug("Failed to cache earthquake data: %s", cache_err)

        return events

    @staticmethod
    async def get_event_by_id(event_id: str) -> Optional[SeismicEventData]:
        """
        Fetch single earthquake event details by ID.
        """
        events = await EarthquakeService.get_seismic_events(min_magnitude=0.0, limit=100)
        for ev in events:
            if ev.id.lower() == event_id.lower():
                return ev
        return None


earthquake_service = EarthquakeService()
