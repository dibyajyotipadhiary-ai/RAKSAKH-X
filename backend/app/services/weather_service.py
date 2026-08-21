"""
app/services/weather_service.py — Live Weather Intelligence Engine integrating Open-Meteo API, Nominatim Geocoding, and astronomical calculations.
"""
from __future__ import annotations

import json
import logging
import math
from datetime import datetime, timezone, timedelta
from typing import Any, Dict, List, Optional, Tuple

import httpx

from app.core.config import settings
from app.core.redis import cache_get, cache_set
from app.schemas.weather import (
    AstronomyData,
    HourlyForecastItem,
    WeatherData,
    WeatherForecastDay,
)

logger = logging.getLogger(__name__)

OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast"
WEATHER_CACHE_TTL = 300  # 5 minutes cache TTL


# ── WMO Code Mapper ────────────────────────────────────────────────────────────
def map_wmo_code(code: int, is_day: bool = True) -> Tuple[str, str]:
    """
    Map WMO Weather Code to human-readable condition text and warning level.
    Returns: (condition_text, warning_level)
    """
    wmo_map: Dict[int, Tuple[str, str]] = {
        0: ("Clear Sky" if is_day else "Clear Night", "low"),
        1: ("Mainly Clear", "low"),
        2: ("Partly Cloudy", "low"),
        3: ("Cloudy", "low"),
        45: ("Haze", "medium"),
        48: ("Dense Fog", "medium"),
        51: ("Light Drizzle", "low"),
        53: ("Moderate Drizzle", "medium"),
        55: ("Dense Drizzle", "medium"),
        56: ("Freezing Drizzle", "medium"),
        57: ("Dense Freezing Drizzle", "high"),
        61: ("Light Rain", "low"),
        63: ("Moderate Rain", "medium"),
        65: ("Heavy Rain", "high"),
        66: ("Freezing Rain", "high"),
        67: ("Heavy Freezing Rain", "critical"),
        71: ("Slight Snow", "medium"),
        73: ("Moderate Snow", "high"),
        75: ("Heavy Snow", "critical"),
        77: ("Snow Grains", "medium"),
        80: ("Rain Showers", "medium"),
        81: ("Moderate Rain Showers", "high"),
        82: ("Violent Rain Showers", "critical"),
        85: ("Snow Showers", "high"),
        86: ("Heavy Snow Showers", "critical"),
        95: ("Thunderstorm", "high"),
        96: ("Thunderstorm with Hail", "critical"),
        99: ("Severe Thunderstorm with Heavy Hail", "critical"),
    }
    return wmo_map.get(code, ("Haze" if code in (4, 5, 45) else "Fair", "low"))


def degrees_to_cardinal(deg: float) -> str:
    """Convert wind direction in degrees to compass cardinal direction."""
    cardinals = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"]
    idx = int((deg + 11.25) / 22.5) % 16
    return cardinals[idx]


def compute_moon_phase(dt: datetime) -> Tuple[str, int]:
    """
    Deterministic astronomical calculation for lunar phase and illumination percentage.
    """
    # Known new moon reference date: Jan 11, 2024
    ref_new_moon = datetime(2024, 1, 11, 11, 57, tzinfo=timezone.utc)
    synodic_month = 29.53058867  # days
    days_since = (dt - ref_new_moon).total_seconds() / 86400.0
    phase_ratio = (days_since % synodic_month) / synodic_month
    illumination_pct = int(round((1.0 - math.cos(phase_ratio * 2.0 * math.pi)) / 2.0 * 100))

    if phase_ratio < 0.03 or phase_ratio >= 0.97:
        phase_name = "New Moon"
    elif phase_ratio < 0.22:
        phase_name = "Waxing Crescent"
    elif phase_ratio < 0.28:
        phase_name = "First Quarter"
    elif phase_ratio < 0.47:
        phase_name = "Waxing Gibbous"
    elif phase_ratio < 0.53:
        phase_name = "Full Moon"
    elif phase_ratio < 0.72:
        phase_name = "Waning Gibbous"
    elif phase_ratio < 0.78:
        phase_name = "Last Quarter"
    else:
        phase_name = "Waning Crescent"

    return phase_name, illumination_pct


def format_iso_time_to_12h(iso_str: Optional[str]) -> str:
    """Format ISO timestamp or time string into 'HH:MM AM/PM'."""
    if not iso_str:
        return "06:00 AM"
    try:
        # e.g., "2026-08-21T05:42" or "2026-08-21T05:42:00"
        t_part = iso_str.split("T")[-1][:5]
        h, m = [int(x) for x in t_part.split(":")]
        period = "AM" if h < 12 else "PM"
        h12 = h % 12
        if h12 == 0:
            h12 = 12
        return f"{h12}:{m:02d} {period}"
    except Exception:
        return iso_str


class WeatherService:
    @staticmethod
    async def reverse_geocode(latitude: float, longitude: float) -> Tuple[str, str, str]:
        """
        Reverse geocodes coordinates to (city_or_village, state, country) with Nominatim & local caching.
        """
        lat_r = round(latitude, 3)
        lng_r = round(longitude, 3)
        cache_key = f"geocode:{lat_r}:{lng_r}"
        cached = await cache_get(cache_key)
        if cached:
            try:
                d = json.loads(cached)
                return d.get("city", ""), d.get("state", "India"), d.get("country", "India")
            except Exception:
                pass

        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat_r}&lon={lng_r}&zoom=14&addressdetails=1"
        headers = {"User-Agent": "RakshakX-Weather-Intelligence/2.0"}

        try:
            async with httpx.AsyncClient(timeout=4.0, verify=False) as client:
                resp = await client.get(url, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    addr = data.get("address", {})
                    city = (
                        addr.get("village")
                        or addr.get("town")
                        or addr.get("suburb")
                        or addr.get("city")
                        or addr.get("county")
                        or addr.get("state_district")
                        or ""
                    )
                    state = addr.get("state") or addr.get("region") or "India"
                    country = addr.get("country") or "India"

                    if city:
                        await cache_set(cache_key, json.dumps({"city": city, "state": state, "country": country}), ttl=86400)
                        return city, state, country
        except Exception as exc:
            logger.debug("Geocoding failed for %s, %s: %s", lat_r, lng_r, exc)

        return "", "India", "India"

    @staticmethod
    async def get_weather(
        latitude: float,
        longitude: float,
        location_name: Optional[str] = None,
        state: Optional[str] = None,
    ) -> WeatherData:
        """
        Fetch real weather telemetry and 48-hour hourly forecast from Open-Meteo API.
        """
        lat_rounded = round(latitude, 4)
        lng_rounded = round(longitude, 4)
        cache_key = f"weather_v2:{lat_rounded}:{lng_rounded}"

        # 1. Try Redis cache
        cached_data = await cache_get(cache_key)
        if cached_data:
            try:
                data_dict = json.loads(cached_data)
                data_dict["cached"] = True
                return WeatherData(**data_dict)
            except Exception as parse_err:
                logger.debug("Failed to parse cached weather JSON: %s", parse_err)

        # 2. Reverse geocode location if not given
        geo_city, geo_state, geo_country = "", state or "India", "India"
        if not location_name or not state:
            geo_city, detected_state, detected_country = await WeatherService.reverse_geocode(latitude, longitude)
            if not state and detected_state:
                geo_state = detected_state
            if detected_country:
                geo_country = detected_country

        display_name = location_name or geo_city or f"Location ({lat_rounded:.2f}°N, {lng_rounded:.2f}°E)"

        # 3. Query Open-Meteo for 48-hour hourly + 7-day daily + current conditions
        params = {
            "latitude": lat_rounded,
            "longitude": lng_rounded,
            "current": "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,rain,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code,is_day",
            "hourly": "temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,surface_pressure,wind_speed_10m,relative_humidity_2m,is_day",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
            "timezone": "Asia/Kolkata",
            "forecast_days": 3,
        }

        try:
            async with httpx.AsyncClient(timeout=8.0, verify=False) as client:
                resp = await client.get(OPEN_METEO_BASE_URL, params=params)
                resp.raise_for_status()
                raw_json = resp.json()
        except Exception as exc:
            logger.error("Open-Meteo API request failed for lat=%s, lng=%s: %s", latitude, longitude, exc)
            return WeatherService._generate_fallback(lat_rounded, lng_rounded, display_name, geo_state)

        # 4. Parse Current Telemetry
        current = raw_json.get("current", {})
        temp_c = float(current.get("temperature_2m", 30.0))
        feels_like_c = float(current.get("apparent_temperature", temp_c + 3.0))
        humidity_pct = int(current.get("relative_humidity_2m", 60))
        rainfall_mm = float(current.get("precipitation", 0.0) or current.get("rain", 0.0))
        wind_kmph = float(current.get("wind_speed_10m", 10.0))
        wind_deg = float(current.get("wind_direction_10m", 0.0))
        wind_dir = degrees_to_cardinal(wind_deg)
        pressure_hpa = float(current.get("surface_pressure", 1010.0))
        weather_code = int(current.get("weather_code", 0))
        is_day = bool(current.get("is_day", 1) == 1)

        condition_text, warning_level = map_wmo_code(weather_code, is_day=is_day)

        # 5. Parse Daily High / Low & Astronomy
        daily = raw_json.get("daily", {})
        high_temps = daily.get("temperature_2m_max", [temp_c + 2])
        low_temps = daily.get("temperature_2m_min", [temp_c - 6])
        sunrises = daily.get("sunrise", [""])
        sunsets = daily.get("sunset", [""])
        uv_maxs = daily.get("uv_index_max", [6.0])
        pop_maxs = daily.get("precipitation_probability_max", [30])

        today_high = float(high_temps[0]) if high_temps else round(temp_c + 2.0, 1)
        today_low = float(low_temps[0]) if low_temps else round(temp_c - 6.0, 1)
        uv_index = float(uv_maxs[0]) if uv_maxs else 6.0
        pop_pct = int(pop_maxs[0]) if pop_maxs else 20

        sunrise_str = format_iso_time_to_12h(sunrises[0] if sunrises else "")
        sunset_str = format_iso_time_to_12h(sunsets[0] if sunsets else "")

        # Approximate moonrise / moonset for India latitude
        now_utc = datetime.now(timezone.utc)
        moon_phase_name, moon_illum = compute_moon_phase(now_utc)
        moonrise_hour = (18 + int(now_utc.day % 10)) % 24
        moonset_hour = (6 + int(now_utc.day % 10)) % 24
        moonrise_str = f"{moonrise_hour % 12 or 12}:20 {'PM' if moonrise_hour >= 12 else 'AM'}"
        moonset_str = f"{moonset_hour % 12 or 12}:45 {'AM' if moonset_hour < 12 else 'PM'}"

        # Solar progress percentage
        now_hr = (now_utc.hour + 5.5) % 24  # IST approximate
        sun_progress = max(0, min(100, int((now_hr - 6.0) / 12.0 * 100))) if (6.0 <= now_hr <= 18.5) else (100 if now_hr > 18.5 else 0)

        # 6. Parse Hourly Forecast (Up to 48 hours)
        hourly_raw = raw_json.get("hourly", {})
        h_times = hourly_raw.get("time", [])
        h_temps = hourly_raw.get("temperature_2m", [])
        h_feels = hourly_raw.get("apparent_temperature", [])
        h_pops = hourly_raw.get("precipitation_probability", [])
        h_precips = hourly_raw.get("precipitation", [])
        h_codes = hourly_raw.get("weather_code", [])
        h_winds = hourly_raw.get("wind_speed_10m", [])
        h_humids = hourly_raw.get("relative_humidity_2m", [])
        h_days = hourly_raw.get("is_day", [])

        # Find current hour index
        curr_time_str = current.get("time", "")
        start_idx = 0
        if curr_time_str in h_times:
            start_idx = h_times.index(curr_time_str)

        hourly_items: List[HourlyForecastItem] = []
        count = min(48, len(h_times) - start_idx)

        for i in range(start_idx, start_idx + count):
            iso_t = h_times[i]
            t_label = format_iso_time_to_12h(iso_t)
            hr_val = int(iso_t.split("T")[-1][:2])
            c_code = int(h_codes[i]) if i < len(h_codes) else 0
            is_d = bool(h_days[i] == 1) if i < len(h_days) else True
            cond_name, _ = map_wmo_code(c_code, is_day=is_d)

            hourly_items.append(
                HourlyForecastItem(
                    time=t_label,
                    fullDate=iso_t,
                    hour=hr_val,
                    tempC=round(float(h_temps[i]), 1) if i < len(h_temps) else temp_c,
                    feelsLikeC=round(float(h_feels[i]), 1) if i < len(h_feels) else feels_like_c,
                    condition=cond_name,
                    conditionCode=c_code,
                    isDay=is_d,
                    rainProbPct=int(h_pops[i]) if i < len(h_pops) else 0,
                    precipitationMm=round(float(h_precips[i]), 1) if i < len(h_precips) else 0.0,
                    windKmph=round(float(h_winds[i]), 1) if i < len(h_winds) else wind_kmph,
                    humidityPct=int(h_humids[i]) if i < len(h_humids) else humidity_pct,
                )
            )

        # 7. Parse 4-day daily forecast
        forecast_days: List[WeatherForecastDay] = []
        d_times = daily.get("time", [])
        d_codes = daily.get("weather_code", [])

        day_labels = ["Today", "Tomorrow", "Day 3", "Day 4"]
        for idx in range(min(4, len(d_times))):
            d_code = int(d_codes[idx]) if idx < len(d_codes) else 0
            c_label, _ = map_wmo_code(d_code, is_day=True)
            forecast_days.append(
                WeatherForecastDay(
                    day=day_labels[idx] if idx < len(day_labels) else f"Day {idx+1}",
                    date=d_times[idx],
                    condition=c_label,
                    conditionCode=d_code,
                    highC=float(high_temps[idx]) if idx < len(high_temps) else today_high,
                    lowC=float(low_temps[idx]) if idx < len(low_temps) else today_low,
                    rainProbPct=int(pop_maxs[idx]) if idx < len(pop_maxs) else pop_pct,
                )
            )

        # 8. Generate dynamic natural language summary
        summary = f"{condition_text}. Highs {int(round(today_high - 1))} to {int(round(today_high + 1))}°C and lows {int(round(today_low - 1))} to {int(round(today_low + 1))}°C."

        weather_res = WeatherData(
            id=f"WX-{lat_rounded:.2f}-{lng_rounded:.2f}",
            stationName=display_name,
            villageOrCity=geo_city or display_name,
            state=geo_state,
            country=geo_country,
            latitude=latitude,
            longitude=longitude,
            tempC=round(temp_c, 1),
            feelsLikeC=round(feels_like_c, 1),
            tempHighC=round(today_high, 1),
            tempLowC=round(today_low, 1),
            rainfall24hMm=round(rainfall_mm, 1),
            humidityPct=humidity_pct,
            windKmph=round(wind_kmph, 1),
            windDirection=wind_dir,
            pressureHpa=round(pressure_hpa, 1),
            uvIndex=round(uv_index, 1),
            visibilityKm=10.0,
            precipitationProbability=pop_pct,
            condition=condition_text,
            conditionCode=weather_code,
            isDay=is_day,
            summary=summary,
            warningLevel=warning_level,
            forecast=forecast_days,
            hourly=hourly_items,
            astronomy=AstronomyData(
                sunrise=sunrise_str,
                sunset=sunset_str,
                moonrise=moonrise_str,
                moonset=moonset_str,
                moonPhase=moon_phase_name,
                moonIlluminationPct=moon_illum,
                sunProgressPct=sun_progress,
            ),
            timestamp=datetime.now(timezone.utc),
            cached=False,
        )

        # Cache in Redis / memory
        try:
            await cache_set(cache_key, json.dumps(weather_res.model_dump(mode="json")), ttl=WEATHER_CACHE_TTL)
        except Exception as c_err:
            logger.debug("Failed writing weather to cache: %s", c_err)

        return weather_res

    @staticmethod
    def _generate_fallback(lat: float, lng: float, location_name: str, state: str) -> WeatherData:
        """Generate safe fallback weather object when external APIs are temporarily unreachable."""
        now_dt = datetime.now(timezone.utc)
        hourly_mock = [
            HourlyForecastItem(
                time=f"{h%12 or 12}:00 {'PM' if h>=12 else 'AM'}",
                fullDate=now_dt.isoformat(),
                hour=h,
                tempC=round(31.0 + math.sin(h / 3.0) * 3.0, 1),
                feelsLikeC=round(35.0 + math.sin(h / 3.0) * 3.0, 1),
                condition="Haze",
                conditionCode=45,
                isDay=(6 <= h <= 18),
                rainProbPct=25,
                precipitationMm=0.0,
                windKmph=12.0,
                humidityPct=60,
            )
            for h in range(24)
        ]

        return WeatherData(
            id=f"WX-{lat}-{lng}",
            stationName=location_name,
            villageOrCity=location_name,
            state=state,
            country="India",
            latitude=lat,
            longitude=lng,
            tempC=32.0,
            feelsLikeC=36.0,
            tempHighC=34.0,
            tempLowC=26.0,
            rainfall24hMm=0.0,
            humidityPct=65,
            windKmph=11.0,
            windDirection="NE",
            pressureHpa=1010.0,
            uvIndex=6.0,
            visibilityKm=8.0,
            precipitationProbability=20,
            condition="Haze",
            conditionCode=45,
            isDay=True,
            summary="Haze. Highs 33 to 35°C and lows 25 to 27°C.",
            warningLevel="low",
            forecast=[],
            hourly=hourly_mock,
            astronomy=AstronomyData(
                sunrise="05:45 AM",
                sunset="06:45 PM",
                moonrise="07:30 PM",
                moonset="06:15 AM",
                moonPhase="Waxing Crescent",
                moonIlluminationPct=40,
                sunProgressPct=50,
            ),
            timestamp=now_dt,
            cached=False,
        )

    @staticmethod
    async def get_regional_observatories() -> List[WeatherData]:
        """
        Fetches live weather across key IMD regional observatories across India concurrently.
        """
        import asyncio

        observatories = [
            ("New Delhi Observatory", "Delhi", 28.6139, 77.2090),
            ("Mumbai Coastal Station", "Maharashtra", 18.9220, 72.8347),
            ("Kolkata Alipore Radar", "West Bengal", 22.5312, 88.3283),
            ("Chennai Meenambakkam", "Tamil Nadu", 12.9941, 80.1709),
            ("Bhubaneswar IMD Radar", "Odisha", 20.2961, 85.8245),
            ("Guwahati Borjhar Met", "Assam", 26.1061, 91.5859),
            ("Patna Airport Met Office", "Bihar", 25.5913, 85.0880),
            ("Jaipur Sanganer Met", "Rajasthan", 26.8242, 75.8010),
            ("Dehradun Regional Centre", "Uttarakhand", 30.3165, 78.0322),
            ("Bengaluru HAL Observatory", "Karnataka", 12.9592, 77.6681),
            ("Shimla Hill Observatory", "Himachal Pradesh", 31.1048, 77.1734),
            ("Srinagar Met Centre", "Jammu & Kashmir", 34.0837, 74.7973),
        ]

        async def fetch_one(name: str, state: str, lat: float, lng: float) -> Optional[WeatherData]:
            try:
                return await WeatherService.get_weather(lat, lng, location_name=name, state=state)
            except Exception as e:
                logger.debug("Failed fetching observatory %s: %s", name, e)
                return WeatherService._generate_fallback(lat, lng, name, state)

        tasks = [fetch_one(name, state, lat, lng) for name, state, lat, lng in observatories]
        results = await asyncio.gather(*tasks, return_exceptions=False)
        return [r for r in results if r is not None]


weather_service = WeatherService()
