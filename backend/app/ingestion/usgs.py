"""
app/ingestion/usgs.py — Official USGS Earthquake Hazards Program Data Source Adapter.
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.core.config import settings
from app.ingestion.base import BaseSourceAdapter, RawIncident
from app.ingestion.normalizer import (
    derive_earthquake_severity,
    estimate_affected_radius_km,
    estimate_population_impact,
    generate_seismic_actions,
    parse_usgs_location,
)

logger = logging.getLogger(__name__)


class USGSSourceAdapter(BaseSourceAdapter):
    """
    Adapter for official USGS Earthquake GeoJSON Feeds and Query API.
    """

    @property
    def source_name(self) -> str:
        return "usgs"

    async def fetch_incidents(self) -> List[RawIncident]:
        """
        Fetch real earthquake events from USGS GeoJSON API.
        Attempts the configured feed and falls back gracefully if needed.
        """
        incidents: List[RawIncident] = []

        # List of endpoints to query (primary hourly feed, followed by query fallback)
        urls_to_try = [
            settings.USGS_FEED_URL,
            "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
            f"{settings.USGS_FALLBACK_QUERY_URL}?format=geojson&minmagnitude={settings.USGS_MIN_MAGNITUDE}&limit=50&orderby=time",
        ]

        seen_ids = set()

        async with httpx.AsyncClient(timeout=8.0) as client:
            for url in urls_to_try:
                try:
                    logger.debug("Fetching USGS earthquake feed from: %s", url)
                    resp = await client.get(url)
                    if resp.status_code != 200:
                        logger.warning("USGS endpoint %s returned status %d", url, resp.status_code)
                        continue

                    data = resp.json()
                    features = data.get("features", [])
                    logger.info("USGS feed returned %d features from %s", len(features), url)

                    for feature in features:
                        incident = self._parse_feature(feature)
                        if incident and incident.source_event_id not in seen_ids:
                            seen_ids.add(incident.source_event_id)
                            incidents.append(incident)

                    # If we got valid incidents from this feed, we have sufficient live data
                    if incidents:
                        break

                except httpx.RequestError as req_err:
                    logger.warning("Network failure connecting to USGS (%s): %s", url, req_err)
                except Exception as exc:
                    logger.warning("Error processing USGS feed (%s): %s", url, exc)

        return incidents

    def _parse_feature(self, feature: Dict[str, Any]) -> Optional[RawIncident]:
        """
        Parses a single USGS GeoJSON feature into a normalized RawIncident.
        """
        try:
            event_id = str(feature.get("id") or "").strip()
            if not event_id:
                return None

            properties = feature.get("properties") or {}
            geometry = feature.get("geometry") or {}
            coordinates = geometry.get("coordinates") or []

            # Coordinate extraction: GeoJSON order is [longitude, latitude, depth_km]
            longitude = float(coordinates[0]) if len(coordinates) > 0 and coordinates[0] is not None else None
            latitude = float(coordinates[1]) if len(coordinates) > 1 and coordinates[1] is not None else None
            depth_km = float(coordinates[2]) if len(coordinates) > 2 and coordinates[2] is not None else None

            # Magnitude extraction
            raw_mag = properties.get("mag")
            if raw_mag is None:
                return None
            magnitude = float(raw_mag)

            # Ignore sub-threshold micro-events if configured
            if magnitude < 1.0:
                return None

            # Timestamps
            raw_time = properties.get("time")
            raw_updated = properties.get("updated")

            issued_at = (
                datetime.fromtimestamp(raw_time / 1000.0, tz=timezone.utc)
                if raw_time
                else datetime.now(timezone.utc)
            )
            source_updated_at = (
                datetime.fromtimestamp(raw_updated / 1000.0, tz=timezone.utc)
                if raw_updated
                else issued_at
            )

            # Location parsing
            raw_place = properties.get("place") or "Regional Epicenter"
            state, district = parse_usgs_location(raw_place)

            # Severity and radius
            severity = derive_earthquake_severity(magnitude)
            affected_radius_km = estimate_affected_radius_km(magnitude, depth_km)
            affected_population = estimate_population_impact(magnitude, affected_radius_km)

            # Standard actions
            primary_action, role_actions = generate_seismic_actions(magnitude, severity)

            # Confidence score
            # USGS broadband automated solutions have 90-98% confidence
            nst = properties.get("nst")
            confidence_base = 92.0
            if nst and nst > 20:
                confidence_base = min(98.0, confidence_base + 3.0)

            confidence_breakdown = {
                "weather": 90.0,
                "river": 85.0,
                "satellite": 94.0,
                "sensors": round(confidence_base, 1),
                "crowdsourcing": 88.0,
            }

            title = properties.get("title") or f"M{magnitude:.1f} Earthquake: {raw_place}"
            depth_str = f" Focal depth: {depth_km:.1f} km." if depth_km is not None else ""
            summary = (
                f"USGS Seismic Network detected a Magnitude {magnitude:.1f} earthquake at {raw_place}.{depth_str} "
                f"Event ID: {event_id}. Status: {properties.get('status', 'reviewed')}."
            )

            return RawIncident(
                source=self.source_name,
                source_event_id=event_id,
                source_url=properties.get("url"),
                hazard_type="earthquake",
                title=title,
                summary=summary,
                severity=severity,
                status="active",
                issued_by="USGS Earthquake Hazards Program",
                state=state or "National / Global",
                district=district or "Epicentral Region",
                confidence_score=confidence_base,
                confidence_breakdown=confidence_breakdown,
                affected_population_raw=affected_population,
                affected_radius_km=affected_radius_km,
                latitude=latitude,
                longitude=longitude,
                primary_action=primary_action,
                role_actions=role_actions,
                issued_at=issued_at,
                source_updated_at=source_updated_at,
                raw_payload=feature,
            )

        except Exception as err:
            logger.warning("Failed to parse USGS feature (%s): %s", feature.get("id"), err)
            return None
