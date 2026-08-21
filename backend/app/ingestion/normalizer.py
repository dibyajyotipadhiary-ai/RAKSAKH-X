"""
app/ingestion/normalizer.py — Data normalization and validation rules for external incidents.
"""
from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Dict, List, Optional, Tuple

from app.ingestion.base import RawIncident


def derive_earthquake_severity(magnitude: float) -> str:
    """
    Derives standardized severity rating from earthquake Moment/Richter magnitude (M):
    - M >= 6.5 : 'critical' (Catastrophic/severe ground acceleration and structural impact)
    - 5.0 <= M < 6.5 : 'high' (Strong shaking with potential building damage)
    - 4.0 <= M < 5.0 : 'moderate' (Felt widely, minor non-structural tremors)
    - M < 4.0 : 'low' (Minor/micro-seismic activity)
    """
    if magnitude >= 6.5:
        return "critical"
    if magnitude >= 5.0:
        return "high"
    if magnitude >= 4.0:
        return "moderate"
    return "low"


def estimate_affected_radius_km(magnitude: float, depth_km: Optional[float] = None) -> float:
    """
    Empirical radius calculation based on seismic energy attenuation.
    Higher magnitudes increase radius exponentially; deeper focal points attenuate surface radius.
    """
    base_radius = max(5.0, round(10 ** (0.38 * magnitude - 0.3), 1))
    if depth_km and depth_km > 70.0:
        # Deep focus earthquakes have wider but attenuated felt radius
        base_radius = round(base_radius * 1.25, 1)
    return min(base_radius, 800.0)


def estimate_population_impact(magnitude: float, radius_km: float) -> int:
    """
    Conservative baseline population estimate based on average regional density.
    """
    area_sq_km = math.pi * (radius_km ** 2)
    # Conservative baseline density assumption (~120 people/km² regional average)
    raw_estimate = int(area_sq_km * min(150, 10 * magnitude))
    return max(1000, min(raw_estimate, 15_000_000))


def parse_usgs_location(place: Optional[str]) -> Tuple[Optional[str], Optional[str]]:
    """
    Parses USGS place strings like:
    - '23 km NE of Jurm, Afghanistan' -> (state='Afghanistan', district='Jurm')
    - 'Off the coast of Oregon' -> (state='Oregon', district='Coastal Waters')
    - '12 km W of Silchar, Assam, India' -> (state='Assam', district='Silchar')
    - 'Northern Mid-Atlantic Ridge' -> (state='Mid-Atlantic Ridge', district=None)
    """
    if not place:
        return None, None

    cleaned = place.strip()
    # Check if there is a regional suffix after a comma
    if "," in cleaned:
        parts = [p.strip() for p in cleaned.split(",") if p.strip()]
        if len(parts) >= 2:
            state_part = parts[-1]
            local_part = parts[-2]
            # Strip relative prefix e.g. "23 km NE of Jurm" -> "Jurm"
            if " of " in local_part:
                local_part = local_part.split(" of ")[-1].strip()
            return state_part, local_part

    if " of " in cleaned:
        target = cleaned.split(" of ")[-1].strip()
        return target, None

    return cleaned, None


def generate_seismic_actions(magnitude: float, severity: str) -> Tuple[str, Dict[str, List[str]]]:
    """
    Generates standardized SOP directives based on event severity.
    """
    if severity == "critical":
        primary = "CRITICAL SEISMIC WARNING: Drop, Cover, and Hold On. Evacuate compromised structures immediately."
        roles = {
            "citizen": [
                "Drop, Cover, and Hold On under sturdy furniture immediately.",
                "Evacuate multi-storey structures if damage is suspected.",
                "Turn off gas mains and avoid elevators.",
            ],
            "responder": [
                "Mobilize Urban Search & Rescue (USAR) units to epicentral zones.",
                "Establish casualty collection points and emergency triage centers.",
                "Initiate aerial reconnaissance and structural integrity sweeps.",
            ],
            "hospital": [
                "Activate mass-casualty surge protocols and prepare trauma suites.",
                "Deploy mobile emergency medical teams to impact perimeters.",
            ],
            "authority": [
                "Issue public emergency broadcast advisory via national alerting channels.",
                "Coordinate disaster relief supplies with district emergency management teams.",
            ],
        }
    elif severity == "high":
        primary = "HIGH SEISMIC ADVISORY: Expect aftershocks. Inspect gas/power lines and stay clear of unstable structures."
        roles = {
            "citizen": [
                "Stay vigilant for potential aftershocks over the next 48 hours.",
                "Inspect homes for structural fissures or gas leaks before re-entering.",
            ],
            "responder": [
                "Stage rapid assessment squads across nearby populated sectors.",
                "Verify status of arterial bridges, viaducts, and power substations.",
            ],
            "hospital": [
                "Prepare outpatient intake for secondary minor trauma injuries.",
            ],
            "authority": [
                "Broadcast regional safety advisory and open emergency public hotlines.",
            ],
        }
    elif severity == "moderate":
        primary = "SEISMIC ADVISORY: Moderate tremor recorded. Assess immediate structural safety and monitor official updates."
        roles = {
            "citizen": [
                "Check for minor interior damage or fallen objects.",
                "Report felt tremors via verified citizen reporting channels.",
            ],
            "responder": [
                "Monitor seismic telemetry streams for potential foreshock/aftershock swarms.",
            ],
            "hospital": [
                "Maintain standard emergency room readiness.",
            ],
            "authority": [
                "Log seismic event telemetry into National Hazard Registry.",
            ],
        }
    else:
        primary = "SEISMIC TELEMETRY: Minor tremor detected by regional seismic sensor networks."
        roles = {
            "citizen": ["No immediate action required. Routine seismic activity."],
            "responder": ["Log broadband seismograph signals for geological records."],
            "hospital": ["Standard operational status."],
            "authority": ["Archive automated event data."],
        }

    return primary, roles


def derive_wildfire_severity(mag_val: Optional[float], mag_unit: str) -> str:
    """
    Derives wildfire severity from burned area / thermal intensity:
    - Area >= 5000 acres or high thermal anomaly -> 'critical'
    - 1000 <= Area < 5000 acres -> 'high'
    - Area < 1000 acres -> 'moderate'
    """
    if mag_val is None:
        return "high"
    if "acre" in mag_unit.lower():
        if mag_val >= 5000:
            return "critical"
        if mag_val >= 1000:
            return "high"
        return "moderate"
    return "high"


def derive_cyclone_severity(mag_val: Optional[float], mag_unit: str) -> str:
    """
    Derives storm severity from wind speed (kts or km/h):
    - Wind >= 64 kts (Category 1+ Hurricane / Very Severe Cyclonic Storm) -> 'critical'
    - 34 <= Wind < 64 kts (Cyclonic Storm / Tropical Storm) -> 'high'
    - Wind < 34 kts (Depression / Moderate Squall) -> 'moderate'
    """
    if mag_val is None:
        return "high"
    # Convert km/h to kts if needed
    wind_kts = mag_val / 1.852 if "km" in mag_unit.lower() else mag_val
    if wind_kts >= 64.0:
        return "critical"
    if wind_kts >= 34.0:
        return "high"
    return "moderate"


def parse_location_from_title(title: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Parses geographic entities from natural hazard titles e.g.
    'Wildfire Picture Rock, Lake, Oregon' -> ('Oregon', 'Lake')
    'Tropical Storm Saudel' -> ('International / Western Pacific', 'Marine Sector')
    """
    if not title:
        return None, None

    cleaned = title.strip()
    if "," in cleaned:
        parts = [p.strip() for p in cleaned.split(",") if p.strip()]
        if len(parts) >= 2:
            return parts[-1], parts[-2]
        return parts[0], None

    return "National / Global", "Regional Sector"


def generate_general_hazard_actions(hazard_type: str, severity: str) -> Tuple[str, Dict[str, List[str]]]:
    """
    Generates standardized response actions for cyclones, floods, wildfires, and heatwaves.
    """
    if hazard_type == "fire":
        primary = "WILDFIRE EVACUATION ADVISORY: Containment active. Clear combustible perimeter and adhere to local fire warden routes."
        roles = {
            "citizen": ["Prepare go-bag with essential documents and evacuate immediately if order is issued."],
            "responder": ["Establish containment firebreaks and coordinate water tender air drops."],
            "hospital": ["Prepare respiratory and burn triage beds."],
            "authority": ["Enforce red-flag perimeter closures and deploy disaster relief squads."],
        }
    elif hazard_type == "cyclone":
        primary = "CYCLONE STORM WARNING: Severe squalls and coastal storm surge expected. Secure loose roofs and move to designated cyclone shelters."
        roles = {
            "citizen": ["Move to inland pucca cyclone shelters. Stock emergency drinking water and non-perishable food."],
            "responder": ["Pre-position inflatable boats, tree-clearing chainsaws, and emergency restoration teams."],
            "hospital": ["Test auxiliary backup power generators and stock emergency blood banks."],
            "authority": ["Issue mandatory coastal evacuation advisories and suspend sea vessel operations."],
        }
    elif hazard_type == "flood":
        primary = "RIVER FLOOD & INUNDATION BULLETIN: Rapid discharge recorded. Evacuate low-lying riverine embankments."
        roles = {
            "citizen": ["Move livestock and valuables to elevated ground. Never drive through flooded causeways."],
            "responder": ["Deploy NDRF/SDRF rescue boats and inspect embankment breach vulnerabilities."],
            "hospital": ["Stock water purification chlorine tablets and anti-venom supplies."],
            "authority": ["Regulate dam sluice gates and issue river basin flood inundation maps."],
        }
    elif hazard_type == "heatwave":
        primary = "SEVERE HEATWAVE ADVISORY: Avoid outdoor exposure during 11:00 AM - 4:00 PM peak hours. Maintain hydration."
        roles = {
            "citizen": ["Drink plenty of water and oral rehydration solutions (ORS). Stay in shaded/ventilated indoor spaces."],
            "responder": ["Set up community hydration kiosks and shaded rest points in high-density markets."],
            "hospital": ["Equip emergency heat-stroke management wards with cooling packs and saline infusions."],
            "authority": ["Adjust working hours for outdoor laborers and issue public health bulletins."],
        }
    else:
        primary = f"EMERGENCY {hazard_type.upper()} BULLETIN: Multi-agency response underway. Follow official safety guidance."
        roles = {
            "citizen": ["Stay alert to official district radio and TV emergency broadcasts."],
            "responder": ["Stand by for emergency deployment instructions."],
            "hospital": ["Maintain operational readiness."],
            "authority": ["Coordinate multi-hazard response protocols."],
        }

    return primary, roles

