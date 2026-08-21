import * as React from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  Layers,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Radio,
  CloudRain,
  Activity,
  Mountain,
  Eye,
  Check,
  Navigation,
  MapPin,
} from "lucide-react";
import {
  DEFAULT_MAP_STYLE,
  SATELLITE_MAP_STYLE,
  TERRAIN_MAP_STYLE,
} from "./DisasterMapLayers";
import type {
  DisasterMapAlert,
  MapBaseStyle,
  MapLayerToggles,
} from "./types";
import { useUserLocation } from "@/hooks/useUserLocation";

interface DisasterLiveMapProps {
  alerts: DisasterMapAlert[];
  selectedAlert: DisasterMapAlert | null;
  onSelectAlert: (alert: DisasterMapAlert) => void;
  className?: string;
}

const INDIA_CENTER: [number, number] = [78.9629, 22.5937];
const INDIA_DEFAULT_ZOOM = 4.6;

export function DisasterLiveMap({
  alerts,
  selectedAlert,
  onSelectAlert,
  className,
}: DisasterLiveMapProps) {
  const userLocation = useUserLocation();
  const mapContainerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const markersRef = React.useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = React.useRef<maplibregl.Marker | null>(null);

  // Automatically start in SATELLITE MODE by default
  const [currentBaseStyle, setCurrentBaseStyle] = React.useState<MapBaseStyle>("satellite");
  const [showStyleMenu, setShowStyleMenu] = React.useState(false);
  const [showLayersMenu, setShowLayersMenu] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const [layers, setLayers] = React.useState<MapLayerToggles>({
    disasterAlerts: true,
    weatherRadar: true,
    seismicEvents: true,
    waterLevels: true,
    stateBoundaries: true,
  });

  // Initialize Map in SATELLITE MODE
  React.useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: SATELLITE_MAP_STYLE,
      center: INDIA_CENTER,
      zoom: INDIA_DEFAULT_ZOOM,
      minZoom: 3.5,
      maxZoom: 18,
      attributionControl: false,
    });

    mapRef.current = map;

    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.resize();
      }
    };

    map.on("load", handleResize);
    map.on("idle", handleResize);
    map.on("render", handleResize);

    const timers = [
      setTimeout(handleResize, 50),
      setTimeout(handleResize, 150),
      setTimeout(handleResize, 300),
      setTimeout(handleResize, 600),
      setTimeout(handleResize, 1200),
    ];

    window.addEventListener("resize", handleResize);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
      if (mapContainerRef.current.parentElement) {
        resizeObserver.observe(mapContainerRef.current.parentElement);
      }
    }

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Base Style when toggled
  const handleStyleChange = (style: MapBaseStyle) => {
    if (!mapRef.current || style === currentBaseStyle) return;
    setCurrentBaseStyle(style);
    setShowStyleMenu(false);

    let styleSpec = SATELLITE_MAP_STYLE;
    if (style === "default") styleSpec = DEFAULT_MAP_STYLE;
    if (style === "terrain") styleSpec = TERRAIN_MAP_STYLE;

    mapRef.current.setStyle(styleSpec);
  };

  // Re-plot Markers whenever alerts or layers change
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (!layers.disasterAlerts) return;

    alerts.forEach((alert) => {
      // Create Custom Pulsing DOM Element
      const el = document.createElement("div");
      el.className = "rakshak-map-marker-container";
      el.style.cursor = "pointer";
      el.style.position = "relative";
      el.style.width = "32px";
      el.style.height = "32px";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";

      const severityColor =
        alert.severity === "CRITICAL"
          ? "#DC2626"
          : alert.severity === "HIGH"
          ? "#EA580C"
          : alert.severity === "MEDIUM"
          ? "#D97706"
          : "#059669";

      const isPulsing = alert.severity === "CRITICAL" || alert.severity === "HIGH";
      el.innerHTML = `
        <div style="
          position: absolute;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: ${severityColor};
          opacity: ${isPulsing ? "0.45" : "0.2"};
          ${isPulsing ? "animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;" : ""}
        "></div>
        <div style="
          position: relative;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: ${severityColor};
          border: 2px solid #FFF4E5;
          box-shadow: 0 2px 8px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.8);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="width: 5px; height: 5px; border-radius: 50%; background: #FFF4E5;"></div>
        </div>
      `;

      // Gold-Plated Hover Popup
      const popup = new maplibregl.Popup({
        offset: 20,
        closeButton: false,
        closeOnClick: false,
        className: "rakshak-map-popup",
      }).setHTML(`
        <div style="
          padding: 10px 12px;
          border-radius: 14px;
          background: linear-gradient(135deg, #E8B478 0%, #D39858 50%, #BA7B3C 100%);
          border: 1px solid rgba(133,67,30,0.7);
          box-shadow: inset 0 1px 2px rgba(255,255,255,0.6), 0 8px 24px rgba(133,67,30,0.45);
          font-family: inherit;
          color: #000000;
          max-width: 230px;
        ">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 10px; font-weight: 900; color: ${severityColor}; text-transform: uppercase;">
            <span>● ${alert.severity}</span>
            <span style="color: #000000; font-weight: 900;">${alert.category}</span>
          </div>
          <div style="font-size: 12px; font-weight: 900; color: #000000; margin-top: 3px; line-height: 1.25;">
            ${alert.title}
          </div>
          <div style="font-size: 10px; font-weight: 900; color: #2E120D; margin-top: 5px;">
            ${alert.locationName}
          </div>
        </div>
      `);

      el.addEventListener("mouseenter", () => popup.addTo(map));
      el.addEventListener("mouseleave", () => popup.remove());
      el.addEventListener("click", () => {
        onSelectAlert(alert);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([alert.longitude, alert.latitude])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [alerts, layers.disasterAlerts, onSelectAlert]);

  // Plot & Sync User Physical Location Marker
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation.coords) {
      const el = document.createElement("div");
      el.className = "rakshak-user-live-pin";
      el.style.width = "32px";
      el.style.height = "32px";
      el.style.position = "relative";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.cursor = "pointer";

      el.innerHTML = `
        <div style="
          position: absolute;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(37, 99, 235, 0.35);
          border: 2px solid #2563EB;
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        "></div>
        <div style="
          position: relative;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #2563EB;
          border: 2.5px solid #FFFFFF;
          box-shadow: 0 0 12px rgba(37, 99, 235, 0.95);
        "></div>
      `;

      const popup = new maplibregl.Popup({ offset: 18, closeButton: false }).setHTML(`
        <div style="padding: 5px 8px; font-family: sans-serif; font-size: 11px; font-weight: 800; color: #111;">
          <span style="display: flex; align-items: center; gap: 4px; color: #2563EB; font-weight: 900;">
            📍 YOU ARE HERE
          </span>
          <span style="font-size: 10px; color: #333; display: block; margin-top: 2px;">
            ${userLocation.coords.latitude.toFixed(5)}°N, ${userLocation.coords.longitude.toFixed(5)}°E
          </span>
          <span style="font-size: 9.5px; color: #666; font-family: monospace;">
            Accuracy: ±${userLocation.accuracy ?? "--"}m
          </span>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation.coords.longitude, userLocation.coords.latitude])
        .setPopup(popup)
        .addTo(map);

      userMarkerRef.current = marker;
    }
  }, [userLocation.coords, userLocation.accuracy]);

  // Focus Map when an alert is selected
  React.useEffect(() => {
    if (!selectedAlert || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [selectedAlert.longitude, selectedAlert.latitude],
      zoom: 8.5,
      essential: true,
      duration: 1200,
    });
  }, [selectedAlert]);

  // Controls
  const handleZoomIn = () => mapRef.current?.zoomIn({ duration: 300 });
  const handleZoomOut = () => mapRef.current?.zoomOut({ duration: 300 });
  const handleResetView = () => {
    mapRef.current?.flyTo({
      center: INDIA_CENTER,
      zoom: INDIA_DEFAULT_ZOOM,
      duration: 1000,
    });
  };

  const handleLocateMe = async () => {
    if (userLocation.coords && mapRef.current) {
      mapRef.current.flyTo({
        center: [userLocation.coords.longitude, userLocation.coords.latitude],
        zoom: 12,
        duration: 1200,
        essential: true,
      });
    } else {
      const ok = await userLocation.requestLocation(true);
      if (ok && userLocation.coords && mapRef.current) {
        mapRef.current.flyTo({
          center: [userLocation.coords.longitude, userLocation.coords.latitude],
          zoom: 12,
          duration: 1200,
          essential: true,
        });
      }
    }
  };

  const toggleFullscreen = () => {
    if (!mapContainerRef.current?.parentElement) return;
    if (!document.fullscreenElement) {
      mapContainerRef.current.parentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      className={`relative w-full h-[620px] sm:h-[660px] lg:h-[700px] rounded-3xl overflow-hidden border border-[#85431E]/60 shadow-[inset_0_1px_2px_rgba(255,255,255,0.5),0_16px_36px_rgba(133,67,30,0.35)] bg-[#BA7B3C]/30 ${className || ""}`}
    >
      {/* 1. Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full absolute inset-0" />

      {/* 2. Top-Left Floating Gold Controls (Map Type & Map Details) */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
        {/* Map Type Switcher — Gold-Plated */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowStyleMenu(!showStyleMenu);
              setShowLayersMenu(false);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-3.5 py-1.5 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_4px_10px_rgba(133,67,30,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
          >
            <MapIcon className="h-3.5 w-3.5 stroke-[2.5]" />
            <span className="capitalize font-black">Map Type: {currentBaseStyle}</span>
          </button>

          {showStyleMenu && (
            <div className="absolute top-full left-0 mt-1.5 w-44 rounded-2xl border border-[#85431E]/70 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-1.5 shadow-2xl backdrop-blur-xl space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-black px-2 py-1 border-b border-[#85431E]/30">
                SELECT MAP MODE
              </div>
              {(["satellite", "default", "terrain"] as MapBaseStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => handleStyleChange(style)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-black capitalize transition-colors cursor-pointer flex items-center justify-between ${
                    currentBaseStyle === style
                      ? "bg-black text-white shadow-xs"
                      : "text-black hover:bg-black/10"
                  }`}
                >
                  <span>{style}</span>
                  {currentBaseStyle === style && <Check className="h-3.5 w-3.5 text-[#D39858]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Map Details Switcher — Gold-Plated */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowLayersMenu(!showLayersMenu);
              setShowStyleMenu(false);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-3.5 py-1.5 text-xs font-black text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_4px_10px_rgba(133,67,30,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
          >
            <Layers className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Telemetry Layers</span>
          </button>

          {showLayersMenu && (
            <div className="absolute top-full left-0 mt-1.5 w-56 rounded-2xl border border-[#85431E]/70 bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] p-2 shadow-2xl backdrop-blur-xl space-y-1">
              <div className="text-[10px] font-black uppercase tracking-wider text-black px-1.5 py-1 border-b border-[#85431E]/30">
                ACTIVE GRID LAYERS
              </div>

              {[
                { key: "disasterAlerts", label: "Disaster Markers", icon: Radio },
                { key: "weatherRadar", label: "Weather Radar", icon: CloudRain },
                { key: "seismicEvents", label: "Seismic NCS Data", icon: Activity },
                { key: "waterLevels", label: "River Basins CWC", icon: Mountain },
              ].map(({ key, label, icon: Icon }) => {
                const isEnabled = layers[key as keyof MapLayerToggles];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setLayers((prev) => ({
                        ...prev,
                        [key]: !prev[key as keyof MapLayerToggles],
                      }))
                    }
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-black text-black hover:bg-black/10 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-black stroke-[2.5]" />
                      {label}
                    </span>
                    <span
                      className={`h-4 w-4 rounded-md flex items-center justify-center border transition-colors ${
                        isEnabled
                          ? "bg-black border-black text-white"
                          : "border-[#85431E]/60 bg-black/10"
                      }`}
                    >
                      {isEnabled && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. Bottom-Right Floating Gold Controls (Locate Me, Zoom, Reset, Fullscreen) */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleLocateMe}
          className="h-8 w-8 flex items-center justify-center rounded-xl border border-[#2563EB]/70 bg-gradient-to-r from-[#DBEAFE] via-[#93C5FD] to-[#3B82F6] text-[#1E3A8A] shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_3px_8px_rgba(37,99,235,0.35)] hover:scale-110 active:scale-95 transition-all cursor-pointer"
          title="Locate Me (Physical Device GPS)"
        >
          <Navigation className="h-4 w-4 text-[#1E3A8A] fill-[#1E3A8A]" />
        </button>

        <button
          type="button"
          onClick={handleZoomIn}
          className="h-8 w-8 flex items-center justify-center rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_3px_8px_rgba(133,67,30,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={handleZoomOut}
          className="h-8 w-8 flex items-center justify-center rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_3px_8px_rgba(133,67,30,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={handleResetView}
          className="h-8 w-8 flex items-center justify-center rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_3px_8px_rgba(133,67,30,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Reset India Center View"
        >
          <RotateCcw className="h-4 w-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="h-8 w-8 flex items-center justify-center rounded-xl border border-[#85431E]/70 bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-black shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_3px_8px_rgba(133,67,30,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Toggle Fullscreen Map"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4 stroke-[2.5]" />
          ) : (
            <Maximize2 className="h-4 w-4 stroke-[2.5]" />
          )}
        </button>
      </div>

      {/* 4. Bottom-Left Gold-Plated Map Legend */}
      <div className="absolute bottom-4 left-4 z-20 hidden sm:flex items-center gap-3 rounded-2xl border border-[#85431E]/60 bg-gradient-to-r from-[#E8B478] via-[#D39858] to-[#BA7B3C] px-3.5 py-1.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.7),0_4px_12px_rgba(133,67,30,0.3)] backdrop-blur-xl text-[10px] font-black">
        <span className="text-black uppercase tracking-wider">SEVERITY:</span>
        <span className="flex items-center gap-1 text-red-900">
          <span className="h-2 w-2 rounded-full bg-red-600 animate-ping" /> CRITICAL
        </span>
        <span className="flex items-center gap-1 text-amber-950">
          <span className="h-2 w-2 rounded-full bg-amber-600" /> HIGH
        </span>
        <span className="flex items-center gap-1 text-yellow-950">
          <span className="h-2 w-2 rounded-full bg-yellow-600" /> MEDIUM
        </span>
        <span className="flex items-center gap-1 text-emerald-950">
          <span className="h-2 w-2 rounded-full bg-emerald-700" /> LOW
        </span>
      </div>
    </div>
  );
}
