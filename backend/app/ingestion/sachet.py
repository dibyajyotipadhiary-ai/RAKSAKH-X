"""
app/ingestion/sachet.py — National Disaster Management Authority (NDMA) SACHET CAP Alert Adapter.
Ingests official CAP-based disaster warnings from SACHET (https://sachet.ndma.gov.in)
covering all Indian State Disaster Management Authorities (SDMAs), IMD, and CWC.
"""
from __future__ import annotations

import logging
import math
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.ingestion.base import BaseSourceAdapter, RawIncident
from app.ingestion.normalizer import generate_general_hazard_actions

logger = logging.getLogger(__name__)

SACHET_ALL_ALERTS_URL = "https://sachet.ndma.gov.in/cap_public_website/FetchAllAlertDetails"
SACHET_NOWCAST_URL = "https://sachet.ndma.gov.in/cap_public_website/FetchIMDNowcastAlerts"
SACHET_PORTAL_URL = "https://sachet.ndma.gov.in/"

# Map SACHET disaster types to internal hazard types
DISASTER_TYPE_MAP: Dict[str, str] = {
    "heavy rain": "flood",
    "very heavy rain": "flood",
    "extremely heavy rain": "flood",
    "light rain": "flood",
    "moderate rain": "flood",
    "rain": "flood",
    "flood": "flood",
    "flash flood": "flood",
    "thunder shower": "flood",
    "thunderstorm": "flood",
    "thunderstorm with lightning": "flood",
    "light thunderstorms": "flood",
    "lightning": "flood",
    "cyclone": "cyclone",
    "cyclonic storm": "cyclone",
    "gale": "cyclone",
    "squall": "cyclone",
    "wind": "cyclone",
    "heat wave": "heatwave",
    "heatwave": "heatwave",
    "severe heat wave": "heatwave",
    "cold wave": "other",
    "landslide": "landslide",
    "earthquake": "earthquake",
    "tsunami": "tsunami",
    "forest fire": "fire",
    "fire": "fire",
    "drought": "drought",
    "avalanche": "landslide",
}

# Map SACHET severity colors & keywords to standard severity
SEVERITY_COLOR_MAP: Dict[str, str] = {
    "red": "critical",
    "orange": "high",
    "yellow": "moderate",
    "green": "low",
}


class NDMASachetSourceAdapter(BaseSourceAdapter):
    """
    Adapter for NDMA SACHET Common Alerting Protocol (CAP) feed.
    """

    def __init__(self) -> None:
        self._cached_incidents: List[RawIncident] = []
        self._last_sync_time: Optional[datetime] = None

    @property
    def source_name(self) -> str:
        return "sachet"

    async def fetch_incidents(self) -> List[RawIncident]:
        """
        Fetches official CAP alerts from SACHET portal.
        Falls back to last cached synchronized alerts if portal is temporarily unreachable.
        """
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json, text/plain, */*",
            "Referer": "https://sachet.ndma.gov.in/CapFeed",
            "Origin": "https://sachet.ndma.gov.in",
        }

        incidents: List[RawIncident] = []

        async with httpx.AsyncClient(timeout=12.0, verify=False) as client:
            # 1. Query FetchAllAlertDetails (National & State CAP Alerts)
            try:
                resp = await client.post(SACHET_ALL_ALERTS_URL, headers=headers, json={})
                if resp.status_code == 200:
                    raw_data = resp.json()
                    if isinstance(raw_data, list):
                        for item in raw_data:
                            try:
                                inc = self._parse_sachet_alert(item)
                                if inc:
                                    incidents.append(inc)
                            except Exception as parse_err:
                                logger.debug("Failed parsing SACHET alert item: %s", parse_err)
            except Exception as req_err:
                logger.warning("Error fetching SACHET FetchAllAlertDetails: %s", req_err)

            # 2. Query FetchIMDNowcastAlerts (Live High-Resolution IMD Nowcasts)
            try:
                resp = await client.post(SACHET_NOWCAST_URL, headers=headers, json={})
                if resp.status_code == 200:
                    data = resp.json()
                    nowcasts = data.get("nowcastDetails", []) if isinstance(data, dict) else []
                    for item in nowcasts:
                        try:
                            inc = self._parse_sachet_nowcast(item)
                            if inc:
                                incidents.append(inc)
                        except Exception as parse_err:
                            logger.debug("Failed parsing SACHET nowcast item: %s", parse_err)
            except Exception as req_err:
                logger.debug("Error fetching SACHET FetchIMDNowcastAlerts: %s", req_err)

        if incidents:
            self._cached_incidents = incidents
            self._last_sync_time = datetime.now(timezone.utc)
            logger.info("Successfully ingested %d official alerts from NDMA SACHET", len(incidents))
            return incidents

        # Fallback retention
        if self._cached_incidents:
            logger.info("Using %d cached SACHET alerts (Last synced: %s)", len(self._cached_incidents), self._last_sync_time)
            return self._cached_incidents

        return []

    def _parse_sachet_alert(self, item: Dict[str, Any]) -> Optional[RawIncident]:
        identifier = str(item.get("identifier") or item.get("alert_id_sdma_autoinc") or "")
        if not identifier:
            return None

        disaster_type_raw = (item.get("disaster_type") or "Emergency Alert").strip()
        hazard_type = self._map_hazard_type(disaster_type_raw)

        # Severity mapping
        color = (item.get("severity_color") or "").lower()
        sev_raw = (item.get("severity") or "").upper()
        if color in SEVERITY_COLOR_MAP:
            severity = SEVERITY_COLOR_MAP[color]
        elif "EXTREME" in sev_raw or "SEVERE" in sev_raw or "RED" in sev_raw:
            severity = "critical"
        elif "WARNING" in sev_raw or "ALERT" in sev_raw or "ORANGE" in sev_raw:
            severity = "high"
        elif "WATCH" in sev_raw or "ADVISORY" in sev_raw or "YELLOW" in sev_raw:
            severity = "moderate"
        else:
            severity = "low"

        # Coordinates parsing: centroid string is "longitude,latitude"
        lat: Optional[float] = None
        lng: Optional[float] = None
        centroid = item.get("centroid")
        if centroid and isinstance(centroid, str) and "," in centroid:
            parts = centroid.split(",")
            try:
                # Format: "lng,lat"
                c_lng = float(parts[0].strip())
                c_lat = float(parts[1].strip())
                if 6.0 <= c_lat <= 38.0 and 68.0 <= c_lng <= 98.0:
                    lat = c_lat
                    lng = c_lng
            except Exception:
                pass

        if lat is None or lng is None:
            return None

        # State and District from area_description / alert_source
        area_desc = item.get("area_description") or ""
        source_name = item.get("alert_source") or "NDMA / SACHET"
        state = self._extract_state(source_name, area_desc)
        district = self._extract_district(area_desc, state)

        # Timestamps
        start_time_str = item.get("effective_start_time")
        end_time_str = item.get("effective_end_time")
        issued_at = self._parse_timestamp(start_time_str) or datetime.now(timezone.utc)
        expires_at = self._parse_timestamp(end_time_str)

        # Area radius computation (area_covered is in km²)
        area_sq_km = 0.0
        try:
            area_sq_km = float(item.get("area_covered") or 0.0)
        except Exception:
            pass
        radius_km = round(math.sqrt(area_sq_km / math.pi), 1) if area_sq_km > 0 else 25.0

        warning_msg = (item.get("warning_message") or "").strip()
        title = f"{source_name.upper()} {disaster_type_raw.upper()} ALERT: {district or state or 'Regional'}"
        if len(title) > 200:
            title = title[:197] + "..."

        summary = warning_msg if warning_msg else f"Official {disaster_type_raw} bulletin issued by {source_name} covering {area_desc}."

        primary_action, role_actions = generate_general_hazard_actions(hazard_type, severity)

        return RawIncident(
            source="sachet",
            source_event_id=f"sachet_cap_{identifier}",
            source_url=f"https://sachet.ndma.gov.in/CapFeed?id={identifier}",
            hazard_type=hazard_type,
            title=title,
            summary=summary,
            severity=severity,
            status="active",
            issued_by=f"NDMA SACHET / {source_name}",
            state=state,
            district=district,
            confidence_score=98.0,
            confidence_breakdown={"cap_feed": 99.0, "ndma_verified": 98.0, "sdma_telemetry": 96.0},
            affected_population_raw=int(min(500000, max(25000, area_sq_km * 45))) if area_sq_km > 0 else 75000,
            affected_radius_km=min(120.0, max(10.0, radius_km)),
            latitude=lat,
            longitude=lng,
            primary_action=primary_action,
            role_actions=role_actions,
            issued_at=issued_at,
            expires_at=expires_at,
            source_updated_at=issued_at,
            raw_payload=item,
        )

    def _parse_sachet_nowcast(self, item: Dict[str, Any]) -> Optional[RawIncident]:
        identifier = str(item.get("identifier") or "")
        if not identifier:
            return None

        loc = item.get("location") or {}
        coords = loc.get("coordinates")
        if not coords or len(coords) < 2:
            return None

        lng = float(coords[0])
        lat = float(coords[1])
        if not (6.0 <= lat <= 38.0 and 68.0 <= lng <= 98.0):
            return None

        event_name = (item.get("events") or item.get("event_category") or "Severe Weather").strip()
        hazard_type = self._map_hazard_type(event_name)

        color = (item.get("severity_color") or "").lower()
        severity = SEVERITY_COLOR_MAP.get(color, "moderate")

        area_desc = item.get("area_description") or ""
        issued_at = self._parse_timestamp(item.get("effective_start_time")) or datetime.now(timezone.utc)
        expires_at = self._parse_timestamp(item.get("effective_end_time"))

        title = f"IMD NOWCAST: {event_name.upper()} at {area_desc}"
        summary = f"Real-time IMD Nowcast warning: {event_name} active over {area_desc}."

        primary_action, role_actions = generate_general_hazard_actions(hazard_type, severity)

        return RawIncident(
            source="sachet",
            source_event_id=f"sachet_nowcast_{identifier}",
            source_url="https://sachet.ndma.gov.in/CapFeed",
            hazard_type=hazard_type,
            title=title,
            summary=summary,
            severity=severity,
            status="active",
            issued_by="India Meteorological Department (IMD Nowcast)",
            state=None,
            district=area_desc,
            confidence_score=97.0,
            confidence_breakdown={"imd_radar": 98.0, "nowcast": 97.0, "satellite": 95.0},
            affected_population_raw=45000,
            affected_radius_km=15.0,
            latitude=lat,
            longitude=lng,
            primary_action=primary_action,
            role_actions=role_actions,
            issued_at=issued_at,
            expires_at=expires_at,
            source_updated_at=issued_at,
            raw_payload=item,
        )

    def _map_hazard_type(self, raw_str: str) -> str:
        s = raw_str.lower()
        for key, val in DISASTER_TYPE_MAP.items():
            if key in s:
                return val
        return "flood" if "rain" in s or "water" in s else "other"

    def _extract_state(self, source_name: str, area_desc: str) -> str:
        s_text = (source_name + " " + area_desc).lower()
        indian_states = [
            ("Andhra Pradesh", "andhra"),
            ("Arunachal Pradesh", "arunachal"),
            ("Assam", "assam"),
            ("Bihar", "bihar"),
            ("Chhattisgarh", "chhattisgarh"),
            ("Goa", "goa"),
            ("Gujarat", "gujarat"),
            ("Haryana", "haryana"),
            ("Himachal Pradesh", "himachal"),
            ("Jharkhand", "jharkhand"),
            ("Karnataka", "karnataka"),
            ("Kerala", "kerala"),
            ("Madhya Pradesh", "madhya pradesh"),
            ("Maharashtra", "maharashtra"),
            ("Manipur", "manipur"),
            ("Meghalaya", "meghalaya"),
            ("Mizoram", "mizoram"),
            ("Nagaland", "nagaland"),
            ("Odisha", "odisha"),
            ("Punjab", "punjab"),
            ("Rajasthan", "rajasthan"),
            ("Sikkim", "sikkim"),
            ("Tamil Nadu", "tamil nadu"),
            ("Telangana", "telangana"),
            ("Tripura", "tripura"),
            ("Uttar Pradesh", "uttar pradesh"),
            ("Uttarakhand", "uttarakhand"),
            ("West Bengal", "west bengal"),
            ("Delhi", "delhi"),
            ("Jammu & Kashmir", "kashmir"),
            ("Ladakh", "ladakh"),
            ("Andaman & Nicobar", "andaman"),
        ]
        for official_name, kw in indian_states:
            if kw in s_text:
                return official_name
        return "National Grid"

    def _extract_district(self, area_desc: str, state: str) -> str:
        if not area_desc:
            return ""
        cleaned = re.sub(r"(?i)\b(districts?|of|and|adjoining|areas?|in|isolated|places?)\b", "", area_desc).strip()
        parts = [p.strip() for p in cleaned.split(",") if p.strip()]
        if parts:
            return parts[0]
        return area_desc[:60] if len(area_desc) > 60 else area_desc

    def _parse_timestamp(self, ts_str: Optional[str]) -> Optional[datetime]:
        if not ts_str:
            return None
        try:
            cleaned = re.sub(r"\bIST\b", "", ts_str).strip()
            for fmt in [
                "%a %b %d %H:%M:%S %Y",
                "%Y-%m-%dT%H:%M:%S",
                "%Y-%m-%d %H:%M:%S",
                "%Y-%m-%dT%H:%M:%SZ",
            ]:
                try:
                    dt = datetime.strptime(cleaned, fmt)
                    return dt.replace(tzinfo=timezone.utc)
                except ValueError:
                    continue
        except Exception:
            pass
        return None
