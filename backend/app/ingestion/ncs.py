"""
app/ingestion/ncs.py — National Centre for Seismology (NCS) Earthquake Ingestion Adapter.
Official earthquake reports from Ministry of Earth Sciences, Govt. of India (https://riseq.seismo.gov.in/riseq/earthquake).
"""
from __future__ import annotations

import json
import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.ingestion.base import BaseSourceAdapter, RawIncident
from app.ingestion.normalizer import generate_general_hazard_actions

logger = logging.getLogger(__name__)

NCS_RISEQ_URL = "https://riseq.seismo.gov.in/riseq/earthquake"
NCS_PORTAL_URL = "https://riseq.seismo.gov.in/"


class NCSSourceAdapter(BaseSourceAdapter):
    """
    Adapter for official National Centre for Seismology (NCS) earthquake events in India & surrounding regions.
    """

    def __init__(self) -> None:
        self._cached_incidents: List[RawIncident] = []
        self._last_sync_time: Optional[datetime] = None

    @property
    def source_name(self) -> str:
        return "ncs"

    async def fetch_incidents(self) -> List[RawIncident]:
        """
        Fetches official reviewed earthquake records from National Centre for Seismology.
        """
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }

        incidents: List[RawIncident] = []

        try:
            async with httpx.AsyncClient(timeout=10.0, verify=False) as client:
                resp = await client.get(NCS_RISEQ_URL, headers=headers, follow_redirects=True)
                if resp.status_code == 200:
                    matches = re.findall(r"data-json=['\"]([^'\"]+)['\"]", resp.text)
                    for raw_json_str in matches:
                        try:
                            item = json.loads(raw_json_str)
                            inc = self._parse_ncs_record(item)
                            if inc:
                                incidents.append(inc)
                        except Exception as parse_err:
                            logger.debug("Failed parsing NCS event record: %s", parse_err)
        except Exception as fetch_err:
            logger.warning("Failed querying NCS earthquake feed: %s", fetch_err)

        if incidents:
            self._cached_incidents = incidents
            self._last_sync_time = datetime.now(timezone.utc)
            logger.info("Successfully ingested %d earthquake records from NCS (seismo.gov.in)", len(incidents))
            return incidents

        if self._cached_incidents:
            return self._cached_incidents

        return []

    def _parse_ncs_record(self, item: Dict[str, Any]) -> Optional[RawIncident]:
        event_id = item.get("event_id") or ""
        if not event_id:
            return None

        # Coordinates: "lat, long" string format e.g. "22.607, 94.487"
        lat_long_str = item.get("lat_long") or ""
        if not lat_long_str or "," not in lat_long_str:
            return None

        parts = lat_long_str.split(",")
        try:
            lat = float(parts[0].strip())
            lng = float(parts[1].strip())
        except Exception:
            return None

        # Filter strictly within India & neighboring seismological zone
        if not (4.0 <= lat <= 40.0 and 65.0 <= lng <= 100.0):
            return None

        # Event Name & Epicenter e.g. "M: 3.8 - Myanmar" or "M: 3.1 - Chamoli, Uttarakhand"
        event_name = item.get("event_name") or "Earthquake Event"
        epicenter = event_name
        if " - " in event_name:
            epicenter = event_name.split(" - ", 1)[1].strip()

        # Magnitude & Depth
        mag = 3.5
        depth_km = 10.0
        mag_depth_str = item.get("magnitude_depth") or ""
        # e.g. "M: 3.8 , D: 10km"
        m_match = re.search(r"M:\s*([0-9.]+)", mag_depth_str)
        if m_match:
            try:
                mag = float(m_match.group(1))
            except Exception:
                pass

        d_match = re.search(r"D:\s*([0-9.]+)\s*km", mag_depth_str, re.IGNORECASE)
        if d_match:
            try:
                depth_km = float(d_match.group(1))
            except Exception:
                pass

        # Severity
        if mag >= 6.0:
            severity = "critical"
        elif mag >= 5.0:
            severity = "high"
        elif mag >= 4.0:
            severity = "moderate"
        else:
            severity = "low"

        # Origin Time: "2026-08-21 10:17:58 IST"
        origin_time_str = item.get("origin_time") or ""
        issued_at = self._parse_origin_time(origin_time_str) or datetime.now(timezone.utc)

        # Region identification
        state, district = self._extract_region(epicenter)

        affected_radius_km = min(150.0, max(15.0, mag * 18.0))
        affected_pop = int(min(600000, max(10000, math.pow(mag, 4) * 80)))

        primary_action, role_actions = generate_general_hazard_actions("earthquake", severity)

        title = f"NCS SEISMIC BULLETIN: M{mag:.1f} Earthquake — {epicenter}"
        summary = (
            f"National Centre for Seismology (NCS), Ministry of Earth Sciences recorded an earthquake "
            f"of Magnitude {mag:.1f} at depth {depth_km:.1f} km. Epicenter: {epicenter}. "
            f"Status: {item.get('event_type') or 'Reviewed & Confirmed'}."
        )

        return RawIncident(
            source="ncs",
            source_event_id=f"ncs_eq_{abs(hash(event_id)) % 1000000000}",
            source_url="https://riseq.seismo.gov.in/riseq/earthquake",
            hazard_type="earthquake",
            title=title,
            summary=summary,
            severity=severity,
            status="active",
            issued_by="National Centre for Seismology (NCS)",
            state=state,
            district=district or epicenter,
            confidence_score=99.0,
            confidence_breakdown={"ncs_network": 99.0, "seismograph": 99.0, "depth_confirmed": 98.0},
            affected_population_raw=affected_pop,
            affected_radius_km=affected_radius_km,
            latitude=lat,
            longitude=lng,
            primary_action=primary_action,
            role_actions=role_actions,
            issued_at=issued_at,
            source_updated_at=issued_at,
            raw_payload=item,
        )

    def _extract_region(self, epicenter: str) -> tuple[Optional[str], Optional[str]]:
        if "," in epicenter:
            parts = epicenter.split(",")
            return parts[-1].strip(), parts[0].strip()
        return None, epicenter

    def _parse_origin_time(self, ts_str: str) -> Optional[datetime]:
        if not ts_str:
            return None
        cleaned = re.sub(r"\bIST\b", "", ts_str).strip()
        for fmt in ["%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S"]:
            try:
                dt = datetime.strptime(cleaned, fmt)
                return dt.replace(tzinfo=timezone.utc)
            except ValueError:
                continue
        return None
