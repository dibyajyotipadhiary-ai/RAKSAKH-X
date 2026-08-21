"""
app/ingestion/nasa_eonet.py — NASA Earth Observatory Natural Event Tracker (EONET) Source Adapter.
Ingests real Wildfire, Severe Storm / Cyclone, and Flood incidents from official NASA feeds.
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.ingestion.base import BaseSourceAdapter, RawIncident
from app.ingestion.normalizer import (
    derive_cyclone_severity,
    derive_wildfire_severity,
    generate_general_hazard_actions,
    parse_location_from_title,
)

logger = logging.getLogger(__name__)

NASA_EONET_URL = "https://eonet.gsfc.nasa.gov/api/v3/events"


class NASAEONETSourceAdapter(BaseSourceAdapter):
    """
    Adapter for NASA Earth Observatory Natural Event Tracker (EONET v3).
    """

    @property
    def source_name(self) -> str:
        return "nasa_eonet"

    async def fetch_incidents(self) -> List[RawIncident]:
        """
        Fetch active natural hazard incidents from NASA EONET REST API.
        """
        incidents: List[RawIncident] = []

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                params = {"status": "open", "limit": 40}
                resp = await client.get(NASA_EONET_URL, params=params)

                if resp.status_code != 200:
                    logger.warning("NASA EONET returned status %d", resp.status_code)
                    return []

                data = resp.json()
                events = data.get("events", [])
                events_to_process = events[:20]
                logger.info("NASA EONET returned %d events (processing %d)", len(events), len(events_to_process))

                for event in events_to_process:
                    incident = self._parse_event(event)
                    if incident:
                        incidents.append(incident)

        except httpx.RequestError as req_err:
            logger.warning("Network failure connecting to NASA EONET: %s", req_err)
        except Exception as exc:
            logger.warning("Error processing NASA EONET events: %s", exc)

        return incidents

    def _parse_event(self, event: Dict[str, Any]) -> Optional[RawIncident]:
        """
        Parses a single NASA EONET event into a normalized RawIncident.
        """
        try:
            event_id = str(event.get("id") or "").strip()
            if not event_id:
                return None

            title = event.get("title") or "Unnamed Natural Event"
            categories = event.get("categories") or []
            cat_ids = {c.get("id") for c in categories}

            # Map category to system hazard_type
            hazard_type = "other"
            if "wildfires" in cat_ids:
                hazard_type = "fire"
            elif "severeStorms" in cat_ids:
                hazard_type = "cyclone"
            elif "floods" in cat_ids:
                hazard_type = "flood"
            elif "volcanoes" in cat_ids:
                hazard_type = "other"
            elif "seaLakeIce" in cat_ids:
                return None  # Skip non-emergency polar ice features

            # Geometry extraction (take latest point/observation)
            geometries = event.get("geometry") or []
            if not geometries:
                return None

            latest_geom = geometries[-1]
            coords = latest_geom.get("coordinates")
            if not coords or len(coords) < 2:
                return None

            longitude = float(coords[0])
            latitude = float(coords[1])

            # Timestamp extraction
            raw_date = latest_geom.get("date")
            if raw_date:
                issued_at = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
            else:
                issued_at = datetime.now(timezone.utc)

            # Sources / Provenance
            sources = event.get("sources") or []
            source_url = sources[0].get("url") if sources else f"https://eonet.gsfc.nasa.gov/api/v3/events/{event_id}"
            source_provider = sources[0].get("id") if sources else "NASA EONET"

            # Magnitude extraction (e.g. acres for wildfires, kts for storms)
            mag_val = latest_geom.get("magnitudeValue")
            mag_unit = latest_geom.get("magnitudeUnit") or ""

            # Severity and actions derivation
            if hazard_type == "fire":
                severity = derive_wildfire_severity(mag_val, mag_unit)
                radius_km = 15.0 if (mag_val and mag_val > 1000) else 8.0
                summary = f"NASA Earth Observatory active wildfire hotspot detection. Extent: {mag_val} {mag_unit}. Source: {source_provider}."
            elif hazard_type == "cyclone":
                severity = derive_cyclone_severity(mag_val, mag_unit)
                radius_km = 120.0
                summary = f"NASA Earth Observatory tracked tropical cyclone / severe storm. Wind speed: {mag_val} {mag_unit}. Source: {source_provider}."
            else:
                severity = "high"
                radius_km = 25.0
                summary = f"NASA Earth Observatory active {hazard_type} hazard detection. Source: {source_provider}."

            state, district = parse_location_from_title(title)
            primary_action, role_actions = generate_general_hazard_actions(hazard_type, severity)

            confidence_score = 92.0
            confidence_breakdown = {
                "weather": 88.0,
                "river": 80.0,
                "satellite": 96.0,
                "sensors": 90.0,
                "crowdsourcing": 85.0,
            }

            return RawIncident(
                source=self.source_name,
                source_event_id=event_id,
                source_url=source_url,
                hazard_type=hazard_type,
                title=title,
                summary=summary,
                severity=severity,
                status="active",
                issued_by=f"NASA EONET / {source_provider}",
                state=state or "National / Global",
                district=district or "Hazard Zone",
                confidence_score=confidence_score,
                confidence_breakdown=confidence_breakdown,
                affected_population_raw=int(radius_km * 2500),
                affected_radius_km=radius_km,
                latitude=latitude,
                longitude=longitude,
                primary_action=primary_action,
                role_actions=role_actions,
                issued_at=issued_at,
                source_updated_at=issued_at,
                raw_payload=event,
            )

        except Exception as err:
            logger.warning("Failed to parse NASA EONET event (%s): %s", event.get("id"), err)
            return None
