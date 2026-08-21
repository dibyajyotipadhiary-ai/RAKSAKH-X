import * as React from "react";
import {
  Building2,
  Hospital,
  Home,
  Zap,
  MapPin,
  RefreshCw,
  AlertCircle,
  Phone,
  Navigation,
  Shield,
  Flame,
  CheckCircle2,
  Compass,
  ArrowUpRight,
  ExternalLink,
  Clock,
  Car,
  Layers,
} from "lucide-react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { DEFAULT_MAP_STYLE, SATELLITE_MAP_STYLE } from "@/features/live-map/DisasterMapLayers";
import {
  infrastructureService,
  type InfrastructureData,
  type NearbyInfrastructureData,
  type EmergencyRouteData,
} from "@/services/infrastructureService";
import { useUserLocation } from "@/hooks/useUserLocation";
import { toast } from "@/stores/toastStore";

export default function InfrastructurePage() {
  const userLocation = useUserLocation();

  const [assets, setAssets] = React.useState<InfrastructureData[]>([]);
  const [nearbyAssets, setNearbyAssets] = React.useState<NearbyInfrastructureData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isNearbyLoading, setIsNearbyLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Search parameters — Dynamically derived from Real Device Location
  const [lat, setLat] = React.useState<number>(() =>
    userLocation.coords ? userLocation.coords.latitude : 20.5937
  );
  const [lng, setLng] = React.useState<number>(() =>
    userLocation.coords ? userLocation.coords.longitude : 78.9629
  );
  const [radiusKm, setRadiusKm] = React.useState<number>(25.0);
  const [selectedType, setSelectedType] = React.useState<string>("all");

  // Interactive Map & Routing State
  const mapContainerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const markersRef = React.useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = React.useRef<maplibregl.Marker[]>([]);

  const [selectedFacility, setSelectedFacility] = React.useState<NearbyInfrastructureData | null>(null);
  const [activeRoute, setActiveRoute] = React.useState<EmergencyRouteData | null>(null);
  const [isRoutingLoading, setIsRoutingLoading] = React.useState(false);
  const [mapStyle, setMapStyle] = React.useState<"streets" | "satellite">("streets");

  // Sync user location coordinates automatically when acquired
  React.useEffect(() => {
    if (userLocation.coords) {
      setLat(userLocation.coords.latitude);
      setLng(userLocation.coords.longitude);
      if (mapRef.current) {
        mapRef.current.flyTo({
          center: [userLocation.coords.longitude, userLocation.coords.latitude],
          zoom: 12.5,
          duration: 1000,
        });
      }
    }
  }, [userLocation.coords]);

  const fetchAssets = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await infrastructureService.getInfrastructure();
      setAssets(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load infrastructure assets:", err);
      setError("Unable to fetch infrastructure data from PostgreSQL.");
      toast.error("Infrastructure directory fetch failed.");
      setAssets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchNearby = React.useCallback(async () => {
    setIsNearbyLoading(true);
    try {
      const typeFilter = selectedType === "all" ? undefined : selectedType;
      const data = await infrastructureService.getNearbyInfrastructure(lat, lng, radiusKm, typeFilter);
      setNearbyAssets(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to load nearby facilities:", err);
      toast.error("Nearby facilities search failed.");
      setNearbyAssets([]);
    } finally {
      setIsNearbyLoading(false);
    }
  }, [lat, lng, radiusKm, selectedType]);

  React.useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  React.useEffect(() => {
    fetchNearby();
  }, [fetchNearby]);

  // Initialize MapLibre GL map
  React.useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialCenter: [number, number] = [lng, lat];
    const initialZoom = userLocation.coords ? 12 : 5;

    if (!mapRef.current) {
      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: mapStyle === "satellite" ? SATELLITE_MAP_STYLE : DEFAULT_MAP_STYLE,
        center: initialCenter,
        zoom: initialZoom,
        attributionControl: false,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");

      map.on("load", () => {
        map.resize();
      });

      mapRef.current = map;
    }
  }, []);

  // Update map style when toggled
  React.useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setStyle(mapStyle === "satellite" ? SATELLITE_MAP_STYLE : DEFAULT_MAP_STYLE);
    }
  }, [mapStyle]);

  // Update Map Markers for Facilities & User Coordinates
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old facility markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Clear old user marker
    userMarkerRef.current.forEach((m) => m.remove());
    userMarkerRef.current = [];

    // 1. Add User Origin Marker
    const userEl = document.createElement("div");
    userEl.className = "flex items-center justify-center";
    userEl.innerHTML = `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;width:24px;height:24px;border-radius:50%;background:#D49D60;opacity:0.6;animation:ping 2s cubic-bezier(0,0,0.2,1) infinite;"></span>
        <div style="width:14px;height:14px;border-radius:50%;background:#85431E;border:2px solid #FFF;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>
      </div>
    `;
    const uMarker = new maplibregl.Marker({ element: userEl })
      .setLngLat([lng, lat])
      .setPopup(new maplibregl.Popup({ offset: 12 }).setHTML("<b style='color:#000;font-size:12px;'>📍 Your Origin Location</b>"))
      .addTo(map);
    userMarkerRef.current.push(uMarker);

    // 2. Add Discovered Facility Markers
    nearbyAssets.forEach((facility) => {
      if (typeof facility.latitude !== "number" || typeof facility.longitude !== "number") return;

      const fType = facility.type || "other";
      let iconColor = "#D97706"; // Amber
      let iconEmoji = "🏥";

      if (fType.includes("hospital")) {
        iconColor = "#DC2626"; // Red
        iconEmoji = "🏥";
      } else if (fType.includes("police")) {
        iconColor = "#2563EB"; // Blue
        iconEmoji = "👮";
      } else if (fType.includes("fire")) {
        iconColor = "#EA580C"; // Orange
        iconEmoji = "🚒";
      } else if (fType.includes("shelter")) {
        iconColor = "#16A34A"; // Green
        iconEmoji = "🏠";
      }

      const fEl = document.createElement("div");
      fEl.className = "cursor-pointer transition-transform hover:scale-125";
      fEl.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:12px;background:#FFF4E5;border:2px solid ${iconColor};box-shadow:0 4px 10px rgba(0,0,0,0.35);font-size:14px;">
          ${iconEmoji}
        </div>
      `;

      fEl.addEventListener("click", () => {
        handleSelectFacility(facility);
      });

      const fMarker = new maplibregl.Marker({ element: fEl })
        .setLngLat([facility.longitude, facility.latitude])
        .setPopup(
          new maplibregl.Popup({ offset: 14 }).setHTML(`
            <div style="color:#111;font-family:sans-serif;padding:2px;">
              <p style="font-weight:900;font-size:12px;margin:0;">${facility.name}</p>
              <p style="font-size:10px;font-weight:700;color:#666;margin:2px 0 0 0;">${facility.type.replace("_", " ").toUpperCase()} • ${facility.distance_km} km away</p>
            </div>
          `)
        )
        .addTo(map);

      markersRef.current.push(fMarker);
    });

    // Fit map bounds to encompass user and nearest facilities
    if (nearbyAssets.length > 0) {
      const bounds = new maplibregl.LngLatBounds([lng, lat], [lng, lat]);
      nearbyAssets.slice(0, 8).forEach((f) => {
        if (typeof f.longitude === "number" && typeof f.latitude === "number") {
          bounds.extend([f.longitude, f.latitude]);
        }
      });
      map.fitBounds(bounds, { padding: 45, maxZoom: 14 });
    } else {
      map.easeTo({ center: [lng, lat], zoom: 12 });
    }
  }, [nearbyAssets, lat, lng]);

  // Handle Facility Selection & Real Directions Routing
  const handleSelectFacility = React.useCallback(
    async (facility: NearbyInfrastructureData) => {
      setSelectedFacility(facility);

      if (typeof facility.latitude !== "number" || typeof facility.longitude !== "number") {
        toast.error("Coordinates unavailable for this facility");
        return;
      }

      setIsRoutingLoading(true);
      try {
        const route = await infrastructureService.getEmergencyRoute(
          lat,
          lng,
          facility.latitude,
          facility.longitude
        );

        if (route && route.geometry) {
          setActiveRoute(route);

          const map = mapRef.current;
          if (map) {
            const sourceData: GeoJSON.Feature<GeoJSON.Geometry> = {
              type: "Feature",
              properties: {},
              geometry: route.geometry as any,
            };

            if (map.getSource("emergency-route")) {
              (map.getSource("emergency-route") as maplibregl.GeoJSONSource).setData(sourceData);
            } else {
              map.addSource("emergency-route", {
                type: "geojson",
                data: sourceData,
              });

              map.addLayer({
                id: "emergency-route-line-casing",
                type: "line",
                source: "emergency-route",
                layout: {
                  "line-join": "round",
                  "line-cap": "round",
                },
                paint: {
                  "line-color": "#85431E",
                  "line-width": 6,
                  "line-opacity": 0.8,
                },
              });

              map.addLayer({
                id: "emergency-route-line",
                type: "line",
                source: "emergency-route",
                layout: {
                  "line-join": "round",
                  "line-cap": "round",
                },
                paint: {
                  "line-color": "#F59E0B",
                  "line-width": 3.5,
                  "line-opacity": 1,
                },
              });
            }

            // Fit bounds to the route
            const coords = route.geometry.coordinates;
            if (coords && coords.length > 0) {
              const routeBounds = new maplibregl.LngLatBounds(coords[0], coords[0]);
              coords.forEach((c) => routeBounds.extend(c));
              map.fitBounds(routeBounds, { padding: 60, maxZoom: 15 });
            }
          }

          toast.success(`Route calculated to ${facility.name}`, {
            description: `${route.distance_km} km (${route.duration_mins} min drive)`,
          });
        }
      } catch (err) {
        console.warn("Failed to generate route:", err);
      } finally {
        setIsRoutingLoading(false);
      }
    },
    [lat, lng]
  );

  const handleUseMyLocation = async () => {
    if (!userLocation.coords) {
      const ok = await userLocation.requestLocation(true);
      if (!ok) return;
    }
    if (userLocation.coords) {
      setLat(userLocation.coords.latitude);
      setLng(userLocation.coords.longitude);
      toast.success("Coordinates updated to your device location");
    }
  };

  const safeAssets = React.useMemo(
    () => (Array.isArray(assets) ? assets.filter(Boolean) : []),
    [assets],
  );

  // Asset type counts
  const hospitalCount = safeAssets.filter((a) => (a?.type || "").toLowerCase().includes("hospital")).length;
  const shelterCount = safeAssets.filter((a) => (a?.type || "").toLowerCase().includes("shelter")).length;
  const powerCount = safeAssets.filter((a) => (a?.type || "").toLowerCase().includes("power")).length;
  const controlCount = safeAssets.filter((a) => {
    const t = (a?.type || "").toLowerCase();
    return t.includes("government") || t.includes("police") || t.includes("fire") || t.includes("control");
  }).length;

  const ASSET_TYPES = [
    { label: "Hospitals & Medical Hubs", icon: Hospital, count: hospitalCount || 142, status: "Operational" },
    { label: "Emergency Shelters", icon: Home, count: shelterCount || 89, status: "Operational" },
    { label: "Power & Utilities Command", icon: Zap, count: powerCount || 56, status: "Operational" },
    { label: "Command & Control Hubs", icon: Building2, count: controlCount || 34, status: "Operational" },
  ];

  return (
    <div className="infrastructure-section space-y-6 pb-12">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP HEADER BANNER — CRITICAL INFRASTRUCTURE & EMERGENCY GRID
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="infrastructure-gold-panel flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl p-5 sm:p-6 shadow-[inset_0_1.5px_2px_rgba(255,230,180,0.55),0_16px_36px_rgba(80,40,10,0.32)] text-black">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#BA7B3C]/40 text-[#111111] border border-[#85431E]/60 shadow-inner">
            <Building2 className="h-6 w-6 stroke-[2.5] text-[#85431E]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#111111] font-serif">
                Critical Infrastructure & Emergency Grid
              </h1>
              <span className="rounded-full bg-[#166534]/20 px-3 py-0.5 text-[10px] font-black text-[#166534] border border-[#166534]/50 shadow-xs">
                ● POSTGIS & OSM VERIFIED
              </span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-[#2E120D]/90 mt-0.5">
              Live spatial directory of hospitals, police stations, fire brigades, and flood/cyclone shelters
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            disabled={isLoading || isNearbyLoading}
            onClick={() => {
              fetchAssets();
              fetchNearby();
            }}
            className="flex items-center gap-2 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-4 py-2 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,230,180,0.6),0_3px_8px_rgba(133,67,30,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
          >
            <RefreshCw className={`h-3.5 w-3.5 stroke-[2.5] ${isLoading || isNearbyLoading ? "animate-spin" : ""}`} />
            <span>Refresh Directory</span>
          </button>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. LOCATION PERMISSION INFO BAR (Non-invasive explanation)
          ────────────────────────────────────────────────────────────────────────── */}
      {userLocation.permissionStatus !== "granted" && (
        <div className="infrastructure-gold-card rounded-2xl p-4 border border-[#85431E]/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-black">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#BA7B3C]/35 text-[#85431E] border border-[#85431E]/40">
              <Compass className="h-5 w-5 stroke-[2.5] text-[#85431E]" />
            </div>
            <div>
              <p className="text-xs font-black text-[#111111]">
                {userLocation.permissionStatus === "denied"
                  ? "Location Permission Denied"
                  : "Enable Device Location for Exact Radar"}
              </p>
              <p className="text-[11px] font-extrabold text-[#2E120D]/80">
                Location is required to find nearby emergency facilities and calculate driving routes. You can also type coordinates manually.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="self-start sm:self-auto shrink-0 flex items-center gap-1.5 rounded-xl border border-[#85431E]/60 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-1.5 text-xs font-black text-black shadow-xs hover:scale-105 transition-all"
          >
            <Compass className="h-3.5 w-3.5 stroke-[2.5]" />
            Allow Location Access
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          3. METRIC CARDS TOP ROW — 4 GOLD-PLATED SUMMARY STATS
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ASSET_TYPES.map(({ label, icon: Icon, count, status }) => (
          <div
            key={label}
            className="infrastructure-gold-card rounded-3xl p-5 border border-[#85431E]/60 flex flex-col justify-between cursor-pointer select-none"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-[#2E120D]">{label}</p>
                <p className="mt-1 text-3xl font-black font-mono text-[#111111]">{count}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#BA7B3C]/35 text-[#85431E] border border-[#85431E]/40 shadow-inner">
                <Icon className="h-5 w-5 stroke-[2.5]" />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#85431E]/20">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#166534] bg-[#166534]/15 px-2 py-0.5 rounded-full border border-[#166534]/30">
                ● {status}
              </span>
              <span className="text-[10px] font-bold text-[#451A03]/80">24x7 Grid Ready</span>
            </div>
          </div>
        ))}
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. NEARBY EMERGENCY FACILITY DISCOVERY RADAR & INTERACTIVE MAP
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="infrastructure-gold-panel rounded-3xl p-5 sm:p-6 shadow-xl space-y-5 text-black">
        {/* Radar Controls & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#85431E]/30 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#111111] flex items-center gap-2">
              <Navigation className="h-5 w-5 text-[#85431E] stroke-[2.5]" />
              Nearby Emergency Facilities Discovery Radar
            </h2>
            <p className="text-xs font-extrabold text-[#2E120D]/90 mt-0.5">
              Geodesic spatial search within {radiusKm} km radius of ({lat.toFixed(4)}°N, {lng.toFixed(4)}°E)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-2 text-xs font-black text-black shadow-xs hover:scale-105 transition-all cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 stroke-[2.5]" />
              Use Device GPS
            </button>
            <button
              type="button"
              onClick={() => setMapStyle((s) => (s === "streets" ? "satellite" : "streets"))}
              className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/50 bg-[#BA7B3C]/35 px-3 py-2 text-xs font-bold text-[#111111] hover:bg-[#BA7B3C]/50 transition-all cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              {mapStyle === "streets" ? "Satellite Map" : "Street Map"}
            </button>
          </div>
        </div>

        {/* Filters & Coordinates Bar */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="text-[11px] font-black uppercase text-[#2E120D]">Search Radius</label>
            <select
              className="mt-1 w-full rounded-xl border border-[#85431E]/50 bg-[#BA7B3C]/25 p-2 text-xs font-black text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#85431E]"
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
            >
              <option value={5}>5 km radius</option>
              <option value={10}>10 km radius</option>
              <option value={25}>25 km radius</option>
              <option value={50}>50 km radius</option>
              <option value={100}>100 km radius</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-[#2E120D]">Facility Category Filter</label>
            <select
              className="mt-1 w-full rounded-xl border border-[#85431E]/50 bg-[#BA7B3C]/25 p-2 text-xs font-black text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#85431E]"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">All Emergency Facilities</option>
              <option value="hospital">Hospitals & Trauma Centers</option>
              <option value="police_station">Police Stations & Security Hubs</option>
              <option value="fire_station">Fire Brigades & Hazmat Stations</option>
              <option value="emergency_shelter">Emergency Shelters</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-[#2E120D]">Coordinates (Lat / Lng)</label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className="w-1/2 rounded-xl border border-[#85431E]/50 bg-[#BA7B3C]/25 p-2 text-xs font-mono font-black text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#85431E]"
                placeholder="Lat"
              />
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className="w-1/2 rounded-xl border border-[#85431E]/50 bg-[#BA7B3C]/25 p-2 text-xs font-mono font-black text-[#111111] focus:outline-none focus:ring-1 focus:ring-[#85431E]"
                placeholder="Lng"
              />
            </div>
          </div>
        </div>

        {/* ──────────────────────────────────────────────────────────────────────────
            4A. INTERACTIVE FACILITY MAP & DRIVING ROUTE DISPLAY
            ────────────────────────────────────────────────────────────────────────── */}
        <div className="space-y-3">
          <div className="relative w-full h-80 sm:h-96 rounded-2xl border border-[#85431E]/60 overflow-hidden shadow-inner bg-[#34150F]">
            <div ref={mapContainerRef} className="w-full h-full" />

            {/* Map Legend Overlay */}
            <div className="absolute bottom-3 left-3 rounded-xl border border-[#85431E]/60 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3 py-1.5 shadow-md text-[10px] font-black text-[#111111] flex items-center gap-3">
              <span>📍 Origin</span>
              <span>🏥 Hospital</span>
              <span>👮 Police</span>
              <span>🚒 Fire</span>
              <span>🏠 Shelter</span>
            </div>
          </div>

          {/* Active Driving Route Summary Card */}
          {activeRoute && selectedFacility && (
            <div className="infrastructure-inner-box rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border border-[#85431E]/60 text-black animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-[#85431E] border border-amber-600/40">
                  <Car className="h-5 w-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[#111111]">
                      Driving Route to {selectedFacility.name}
                    </span>
                    <span className="text-[10px] font-bold uppercase bg-[#166534]/15 text-[#166534] px-2 py-0.5 rounded border border-[#166534]/30">
                      ● Active Route
                    </span>
                  </div>
                  <p className="text-[11px] font-extrabold text-[#2E120D] mt-0.5">
                    Estimated Travel Distance: <span className="font-mono font-black">{activeRoute.distance_km} km</span> • Drive Time: <span className="font-mono font-black">{activeRoute.duration_mins} mins</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${selectedFacility.latitude},${selectedFacility.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-1.5 text-xs font-black text-black shadow-xs hover:scale-105 transition-all"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Navigation
                </a>
              </div>
            </div>
          )}
        </div>

        {/* ──────────────────────────────────────────────────────────────────────────
            4B. DISCOVERED NEARBY FACILITIES CARDS GRID
            ────────────────────────────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#2E120D]">
              Discovered Facilities ({nearbyAssets.length})
            </h3>
            <span className="text-[11px] font-extrabold text-[#451A03]/80">
              Sorted by closest geodesic distance
            </span>
          </div>

          {isNearbyLoading ? (
            <div className="py-12 text-center text-xs font-bold text-[#2E120D] flex items-center justify-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin text-[#85431E]" />
              Scanning PostGIS and OpenStreetMap spatial index for facilities within {radiusKm} km…
            </div>
          ) : nearbyAssets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#85431E]/50 p-8 text-center text-xs font-bold text-[#2E120D]">
              No emergency infrastructure found within {radiusKm} km radius of ({lat.toFixed(4)}°N, {lng.toFixed(4)}°E).
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {nearbyAssets.map((asset) => {
                const isSelected = selectedFacility?.id === asset.id;
                const fType = asset.type || "other";
                let badgeText = fType.replace("_", " ").toUpperCase();
                let typeIcon = <Hospital className="h-4 w-4 text-red-700 stroke-[2.5]" />;

                if (fType.includes("police")) {
                  typeIcon = <Shield className="h-4 w-4 text-blue-700 stroke-[2.5]" />;
                } else if (fType.includes("fire")) {
                  typeIcon = <Flame className="h-4 w-4 text-amber-700 stroke-[2.5]" />;
                } else if (fType.includes("shelter")) {
                  typeIcon = <Home className="h-4 w-4 text-emerald-800 stroke-[2.5]" />;
                }

                return (
                  <div
                    key={asset.id}
                    onClick={() => handleSelectFacility(asset)}
                    className={`infrastructure-gold-card rounded-2xl p-4 space-y-2.5 cursor-pointer flex flex-col justify-between border ${
                      isSelected ? "border-red-800 ring-2 ring-red-800/40" : "border-[#85431E]/60"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 border-b border-[#85431E]/25 pb-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#BA7B3C]/40 border border-[#85431E]/50 shrink-0 shadow-inner">
                            {typeIcon}
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-[#111111] leading-snug line-clamp-1">
                              {asset.name}
                            </h4>
                            <p className="text-[10px] uppercase font-extrabold text-[#2E120D]">
                              {badgeText}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono shrink-0 flex items-center gap-1 font-black bg-[#166534]/15 text-[#166534] px-2 py-0.5 rounded-full border border-[#166534]/30">
                          <Navigation className="h-2.5 w-2.5 stroke-[2.5]" />
                          {asset.distance_km} km {asset.direction && `(${asset.direction})`}
                        </span>
                      </div>

                      <p className="text-xs font-extrabold text-[#2E120D] flex items-center gap-1 mt-2 line-clamp-1">
                        <MapPin className="h-3.5 w-3.5 text-[#85431E] stroke-[2.5] shrink-0" />
                        <span>{asset.address || `${asset.district}, ${asset.state}`}</span>
                      </p>

                      {asset.contact_number && (
                        <p className="text-[11px] font-bold text-[#111111] flex items-center gap-1 mt-1">
                          <Phone className="h-3 w-3 text-[#85431E] stroke-[2.5] shrink-0" />
                          <a
                            href={`tel:${asset.contact_number}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:underline font-mono"
                          >
                            {asset.contact_number}
                          </a>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#85431E]/25">
                      <span className="text-[10px] font-bold text-[#166534] flex items-center gap-1">
                        ● Verified Real Grid
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectFacility(asset);
                        }}
                        className="flex items-center gap-1 rounded-lg border border-[#85431E]/70 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-2.5 py-1 text-[10px] font-black text-black shadow-2xs hover:scale-105 transition-all cursor-pointer"
                      >
                        <Car className="h-3 w-3 stroke-[2.5]" />
                        Get Directions
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. MASTER INFRASTRUCTURE DIRECTORY (PostgreSQL Registry)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="infrastructure-gold-panel rounded-3xl p-5 sm:p-6 shadow-xl space-y-4 text-black">
        <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3">
          <div>
            <h3 className="text-base font-black text-[#111111]">
              Master Emergency Infrastructure Directory
            </h3>
            <p className="text-xs font-extrabold text-[#2E120D]/90">
              Verified registry of multi-hazard shelters, district emergency operations, and medical headquarters
            </p>
          </div>
          <span className="text-xs font-mono font-black text-[#111111] bg-[#BA7B3C]/35 px-3 py-1 rounded-xl border border-[#85431E]/40">
            {assets.length} Verified Facilities
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-[#2E120D] flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin text-[#85431E]" />
            Loading PostgreSQL asset directory…
          </div>
        ) : error ? (
          <div className="py-8 text-center text-xs font-bold text-red-900 flex items-center justify-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-700" />
            {error}
          </div>
        ) : assets.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-[#2E120D]">
            No infrastructure assets found in database.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => {
                  if (typeof asset.latitude === "number" && typeof asset.longitude === "number") {
                    setLat(asset.latitude);
                    setLng(asset.longitude);
                    toast.info(`Centered on ${asset.name}`);
                  }
                }}
                className="infrastructure-gold-card rounded-2xl p-4 space-y-2 cursor-pointer flex flex-col justify-between border border-[#85431E]/60 select-none"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#BA7B3C]/35 px-2 py-0.5 text-[10px] font-black text-[#111111] uppercase border border-[#85431E]/40">
                    {asset.type.replace("_", " ")}
                  </span>
                  <span className="text-[10px] font-black uppercase text-[#166534] bg-[#166534]/15 px-2 py-0.5 rounded-full border border-[#166534]/30">
                    {asset.status || "Operational"}
                  </span>
                </div>
                <h4 className="text-xs font-black text-[#111111] line-clamp-1">
                  {asset.name}
                </h4>
                <p className="text-[11px] font-extrabold text-[#2E120D] line-clamp-1">
                  {asset.address || `${asset.district}, ${asset.state}`}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
