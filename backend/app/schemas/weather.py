"""
app/schemas/weather.py — Pydantic schemas for Weather API response.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, Field


class HourlyForecastItem(BaseModel):
    time: str = Field(..., description="Formatted hour string, e.g., '12:30 PM' or '1:00 PM'")
    fullDate: str = Field(..., description="ISO Date-time string")
    hour: int = Field(..., description="Hour of the day 0-23")
    tempC: float = Field(..., description="Temperature in Celsius")
    feelsLikeC: float = Field(..., description="Feels like temperature in Celsius")
    condition: str = Field(..., description="Condition name, e.g. Haze, Thunderstorm, Clear")
    conditionCode: int = Field(..., description="WMO weather condition code")
    isDay: bool = Field(default=True, description="True if daylight hour")
    rainProbPct: int = Field(default=0, description="Precipitation probability %")
    precipitationMm: float = Field(default=0.0, description="Precipitation in mm")
    windKmph: float = Field(default=0.0, description="Wind speed in km/h")
    humidityPct: int = Field(default=50, description="Relative humidity %")


class WeatherForecastDay(BaseModel):
    day: str = Field(..., description="Day label, e.g., 'Today', 'Tomorrow', 'Day 3', 'Day 4'")
    date: str = Field(..., description="ISO Date string, e.g., '2026-08-17'")
    condition: str = Field(..., description="Human readable weather condition")
    conditionCode: int = Field(default=0, description="WMO condition code")
    highC: float = Field(..., description="Maximum temperature in Celsius")
    lowC: float = Field(..., description="Minimum temperature in Celsius")
    rainProbPct: int = Field(..., description="Max precipitation probability percentage")


class AstronomyData(BaseModel):
    sunrise: str = Field(..., description="Sunrise time string, e.g., '05:42 AM'")
    sunset: str = Field(..., description="Sunset time string, e.g., '06:48 PM'")
    moonrise: str = Field(..., description="Moonrise time string, e.g., '07:15 PM'")
    moonset: str = Field(..., description="Moonset time string, e.g., '06:10 AM'")
    moonPhase: str = Field(default="Waxing Crescent", description="Moon phase name")
    moonIlluminationPct: int = Field(default=45, description="Moon illumination percentage")
    sunProgressPct: int = Field(default=50, description="Sun progress arc percentage (0-100)")


class WeatherData(BaseModel):
    id: str = Field(..., description="Station or grid cell identifier")
    stationName: str = Field(..., description="Name of observatory, city, or village")
    villageOrCity: Optional[str] = Field(None, description="Village or city name from geocoding")
    state: str = Field(..., description="State or territory")
    country: str = Field(default="India", description="Country")
    latitude: float = Field(..., description="Geographic latitude")
    longitude: float = Field(..., description="Geographic longitude")
    tempC: float = Field(..., description="Current temperature in Celsius")
    feelsLikeC: float = Field(..., description="Apparent temperature in Celsius")
    tempHighC: float = Field(default=34.0, description="Today's high temperature in Celsius")
    tempLowC: float = Field(default=26.0, description="Today's low temperature in Celsius")
    rainfall24hMm: float = Field(..., description="Precipitation / rainfall accumulated in mm")
    humidityPct: int = Field(..., description="Relative humidity percentage")
    windKmph: float = Field(..., description="Wind speed in km/h")
    windDirection: str = Field(..., description="Wind direction compass cardinal (N, NE, E, SE, S, SW, W, NW)")
    pressureHpa: float = Field(..., description="Surface air pressure in hPa")
    uvIndex: float = Field(default=5.0, description="UV Index rating")
    visibilityKm: float = Field(default=10.0, description="Horizontal visibility in km")
    precipitationProbability: int = Field(default=0, description="Current precipitation probability %")
    condition: str = Field(..., description="Current weather condition summary")
    conditionCode: int = Field(default=0, description="WMO weather code")
    isDay: bool = Field(default=True, description="True if day, False if night")
    summary: str = Field(default="", description="Natural language daily summary")
    warningLevel: str = Field(..., description="Severity warning level: 'critical', 'high', 'medium', or 'low'")
    forecast: List[WeatherForecastDay] = Field(default_factory=list, description="Multi-day regional weather forecast")
    hourly: List[HourlyForecastItem] = Field(default_factory=list, description="48-hour hourly weather forecast")
    astronomy: Optional[AstronomyData] = Field(None, description="Sun and moon timings and phase")
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="Timestamp of telemetry reading")
    cached: bool = Field(default=False, description="True if response served from Redis cache")


class WeatherStationListResponse(BaseModel):
    success: bool = True
    count: int
    data: List[WeatherData]
