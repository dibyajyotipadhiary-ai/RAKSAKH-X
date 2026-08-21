import * as React from "react";
import {
  CloudRain,
  Sun,
  Wind,
  Droplets,
  Gauge,
  AlertTriangle,
  MapPin,
  Calendar,
  ArrowRight,
  ShieldAlert,
  RefreshCw,
  AlertCircle,
  Eye,
  Sparkles,
} from "lucide-react";
import { SeverityBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";
import { useUserLocation } from "@/hooks/useUserLocation";

// Import rich Weather Components
import {
  WeatherHeroCard,
  WeatherMetricsGrid,
  SunMoonWidget,
  Weather48HourModal,
  WeatherSkeletonLoader,
  WeatherDynamicIcon,
} from "@/features/weather";

import {
  weatherService,
  type NormalizedWeatherData,
  type WeatherLocationOption,
  PRESET_INDIAN_LOCATIONS,
} from "@/services/weatherService";

export default function WeatherPage() {
  const userLocation = useUserLocation();

  // State Management — Dynamically initialized from Real Device Location if available
  const [selectedLocation, setSelectedLocation] = React.useState<WeatherLocationOption>(() => {
    if (userLocation.coords) {
      return {
        name: userLocation.areaInfo?.locality || userLocation.areaInfo?.district || "Current Location",
        state: userLocation.areaInfo?.state || "Local State",
        lat: userLocation.coords.latitude,
        lng: userLocation.coords.longitude,
      };
    }
    return {
      name: "Current Location",
      state: "GPS Telemetry",
      lat: 20.5937,
      lng: 78.9629,
    };
  });

  const [isGpsActive, setIsGpsActive] = React.useState<boolean>(() => Boolean(userLocation.coords));
  const [weatherData, setWeatherData] = React.useState<NormalizedWeatherData | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const [is48HourModalOpen, setIs48HourModalOpen] = React.useState<boolean>(false);

  // Sync user location coordinates automatically when acquired
  React.useEffect(() => {
    if (userLocation.coords) {
      const locName = userLocation.areaInfo?.locality || userLocation.areaInfo?.district || "Current Location";
      const stName = userLocation.areaInfo?.state || "Local State";
      setSelectedLocation({
        name: locName,
        state: stName,
        lat: userLocation.coords.latitude,
        lng: userLocation.coords.longitude,
      });
      setIsGpsActive(true);
    }
  }, [userLocation.coords, userLocation.areaInfo]);

  // Main Weather Fetcher
  const fetchWeather = React.useCallback(
    async (isSilent = false) => {
      if (!isSilent) setIsLoading(true);
      else setIsRefreshing(true);
      setError(null);

      try {
        const liveData = await weatherService.getLiveWeather(
          selectedLocation.lat,
          selectedLocation.lng,
          selectedLocation.name === "Current Location" ? undefined : selectedLocation.name,
          selectedLocation.state
        );

        setWeatherData(liveData);
      } catch (err: any) {
        console.error("Failed to load real weather telemetry:", err);
        setError("Weather data temporarily unavailable");
        toast.error("Weather intelligence fetch failed.", {
          description: "Using offline backup telemetry.",
        });
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [selectedLocation]
  );

  // Fetch on location change
  React.useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // Auto-refresh interval (every 5 minutes)
  React.useEffect(() => {
    const interval = setInterval(() => {
      fetchWeather(true);
    }, 300000);
    return () => clearInterval(interval);
  }, [fetchWeather]);

  const handleSelectLocation = (loc: WeatherLocationOption) => {
    setSelectedLocation(loc);
    setIsGpsActive(false);
    toast.success(`Weather location set to ${loc.name}`);
  };

  if (isLoading && !weatherData) {
    return (
      <div className="space-y-6 pb-12">
        <WeatherSkeletonLoader />
      </div>
    );
  }

  if (error && !weatherData) {
    return (
      <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-8 text-center backdrop-blur-3xl shadow-[0_24px_64px_rgba(133,67,30,0.35)]">
        <AlertCircle className="h-9 w-9 text-[#85431E]" />
        <p className="text-base font-black text-[#111111]">{error}</p>
        <p className="text-xs font-bold text-[#34150F] max-w-md">
          Could not connect to Open-Meteo or IMD observational radar grid. Please check network connectivity.
        </p>
        <Button
          size="sm"
          onClick={() => fetchWeather()}
          className="gap-2 mt-2 bg-[#1C0A07] text-[#F7DDBE] border border-[#85431E] hover:bg-[#34150F] font-black"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Connection
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* 1. MASTER GOLD WEATHER HERO CARD (Bhubaneswar Default) */}
      {weatherData && (
        <WeatherHeroCard
          weather={weatherData}
          currentLocationName={selectedLocation.name}
          isGpsActive={isGpsActive}
          onSelectLocation={handleSelectLocation}
          onRefresh={() => fetchWeather(true)}
          isRefreshing={isRefreshing}
          onOpen48HourForecast={() => setIs48HourModalOpen(true)}
        />
      )}

      {/* 2. ATMOSPHERIC METRICS GAUGES GRID (MATCHING GOLD PANELS) */}
      {weatherData && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D39858] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#D39858]" />
              <span>Real-Time Atmospheric Conditions</span>
            </h3>
            <span className="text-[11px] font-bold text-[#BFA896]">
              Open-Meteo & IMD Doppler Sensor Network
            </span>
          </div>
          <WeatherMetricsGrid weather={weatherData} />
        </div>
      )}

      {/* 3. SOLAR/LUNAR EPHEMERIS & MULTI-DAY SYNOPTIC OUTLOOK (MATCHING GOLD PANELS) */}
      {weatherData && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Solar / Lunar Arc Card (5 cols) */}
          <div className="lg:col-span-5">
            <SunMoonWidget astronomy={weatherData.astronomy} className="h-full" />
          </div>

          {/* Right: 4-Day Extended Synoptic Outlook (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative h-full overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_20px_48px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300">
              {/* Top Edge Bevel */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#85431E]" />
                  <h4 className="text-sm sm:text-base font-black text-[#111111] tracking-tight">
                    4-Day Synoptic Weather Outlook
                  </h4>
                </div>
              </div>

              {/* Day Items */}
              <div className="mt-4 space-y-2.5">
                {weatherData.forecast?.map((day, idx) => (
                  <div
                    key={`day-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#85431E]/40 bg-gradient-to-r from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 p-3 shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-[1.01] hover:border-[#85431E] hover:from-[#F7DDBE]/80 hover:to-[#CA9052]/80"
                  >
                    {/* Day label */}
                    <div className="w-24">
                      <p className="text-xs font-black text-[#111111]">{day.day}</p>
                      <p className="text-[10px] font-bold text-[#451A03]">{day.date}</p>
                    </div>

                    {/* Condition & Icon */}
                    <div className="flex items-center gap-2 flex-1 justify-start">
                      <WeatherDynamicIcon condition={day.condition} isDay={true} size={22} />
                      <span className="text-xs font-black text-[#111111] truncate max-w-[140px]">
                        {day.condition}
                      </span>
                    </div>

                    {/* Rain probability */}
                    <div className="flex items-center gap-1 text-[#0369A1] w-16 justify-center">
                      <Droplets className="h-3 w-3 text-[#0369A1]" />
                      <span className="text-xs font-black text-[#0369A1]">{day.rainProbPct}%</span>
                    </div>

                    {/* High / Low */}
                    <div className="flex items-center gap-2 text-xs font-black text-right w-24 justify-end">
                      <span className="text-[#85431E] font-black">{day.highC}°</span>
                      <span className="text-[#85431E]/40">/</span>
                      <span className="text-[#1E3A8A] font-black">{day.lowC}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. PRESET REGIONAL OBSERVATORIES QUICK SWITCHER (MATCHING GOLD PANEL) */}
      <div className="relative overflow-hidden rounded-[2.25rem] border border-[#85431E]/50 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-5 sm:p-6 shadow-[0_20px_48px_rgba(133,67,30,0.35),inset_0_1px_2px_rgba(255,255,255,0.6)] backdrop-blur-3xl transition-all duration-300">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#85431E]" />
              <h4 className="text-sm sm:text-base font-black text-[#111111] tracking-tight">
                Major Indian Meteorological Observatories
              </h4>
            </div>
            <p className="text-xs font-bold text-[#451A03] mt-0.5">
              Click any observatory to load instant live telemetry and 48h forecast
            </p>
          </div>
          <span className="rounded-full bg-[#1C0A07] px-3 py-1 text-[10px] font-black text-[#F7DDBE] border border-[#85431E] shadow-sm">
            IMD SYNOPTIC GRID
          </span>
        </div>

        {/* Observatories Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {PRESET_INDIAN_LOCATIONS.map((loc) => {
            const isSelected = selectedLocation.name === loc.name;
            return (
              <button
                key={`${loc.name}-${loc.state}`}
                onClick={() => handleSelectLocation(loc)}
                className={`flex flex-col items-start p-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "border-[#85431E] bg-[#1C0A07] text-[#F7DDBE] shadow-lg scale-[1.02] ring-1 ring-[#85431E]"
                    : "border-[#85431E]/40 bg-gradient-to-br from-[#F7DDBE]/60 via-[#E2B887]/60 to-[#CA9052]/60 text-[#111111] shadow-xs hover:from-[#F7DDBE]/85 hover:to-[#CA9052]/85 hover:border-[#85431E] hover:scale-[1.02]"
                }`}
              >
                <span
                  className={`text-xs font-black truncate w-full ${
                    isSelected ? "text-[#F7DDBE]" : "text-[#111111]"
                  }`}
                >
                  {loc.name}
                </span>
                <span
                  className={`text-[10px] font-bold mt-0.5 ${
                    isSelected ? "text-[#E2B887]" : "text-[#451A03]"
                  }`}
                >
                  {loc.state}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. 48-HOUR PRECISION FORECAST MODAL */}
      {weatherData && (
        <Weather48HourModal
          isOpen={is48HourModalOpen}
          onClose={() => setIs48HourModalOpen(false)}
          hourly={weatherData.hourly || []}
          locationName={selectedLocation.name}
        />
      )}
    </div>
  );
}
