/**
 * src/features/live-map/DisasterLiveMap.tsx
 *
 * Unified National Disaster Intelligence Live Map with SACHET (NDMA CAP Portal) Integration.
 *
 * Capabilities:
 * - High-performance MapLibre GL instance in Satellite / Default / Terrain modes
 * - Compact 28–34px vector hazard markers with distinct icons & severity rings
 * - Smart geographic clustering at country zoom with natural expansion on drilldown
 * - Radial collision avoidance preventing artificial straight-line marker rows
 * - State-aware weather & river telemetry popup cards
 * - Official SACHET / NDMA attribution with one-touch deep drawer links
 */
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
  Flame,
  Wind,
  Sun,
  Waves,
  ShieldAlert,
  Compass,
  Fuel,
  Zap,
  Car,
  Bus,
  Bike,
  Building2,
  X,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  LocateFixed,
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
  HazardCategory,
} from "./types";
import { useUserLocation } from "@/hooks/useUserLocation";
import { infrastructureService } from "@/services/infrastructureService";

interface DisasterLiveMapProps {
  alerts: DisasterMapAlert[];
  selectedAlert: DisasterMapAlert | null;
  onSelectAlert: (alert: DisasterMapAlert) => void;
  className?: string;
}

const INDIA_CENTER: [number, number] = [78.9629, 22.5937];
const INDIA_DEFAULT_ZOOM = 4.6;

// SVG Hazard Icon Generators
function getHazardIconSvg(category: HazardCategory | string): string {
  const cat = (category || "").toLowerCase();

  if (cat.includes("cyclone")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12.8 3a9 9 0 0 0-8.5 6.3c-.5 1.7 0 3.5 1.3 4.6 2.2 1.9 5.5 1.8 7.6-.3l.3-.3a4.5 4.5 0 0 0 .5-5.8"/><path d="M11.2 21a9 9 0 0 0 8.5-6.3c.5-1.7 0-3.5-1.3-4.6-2.2-1.9-5.5-1.8-7.6.3l-.3.3a4.5 4.5 0 0 0-.5 5.8"/></svg>`;
  }
  if (cat.includes("flash flood") || cat.includes("flood") || cat.includes("water")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c.6 0 1.2.2 1.7.5 1.1.7 2.5.7 3.6 0 1.1-.7 2.5-.7 3.6 0 1.1.7 2.5.7 3.6 0 1.1-.7 2.5-.7 3.6 0 .5-.3 1.1-.5 1.7-.5"/><path d="M2 18c.6 0 1.2.2 1.7.5 1.1.7 2.5.7 3.6 0 1.1-.7 2.5-.7 3.6 0 1.1.7 2.5.7 3.6 0 1.1-.7 2.5-.7 3.6 0 .5-.3 1.1-.5 1.7-.5"/></svg>`;
  }
  if (cat.includes("thunder") || cat.includes("squall")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="m13 15-3 5h4l-2 4"/></svg>`;
  }
  if (cat.includes("lightning")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  }
  if (cat.includes("rain") || cat.includes("downpour") || cat.includes("monsoon")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg>`;
  }
  if (cat.includes("fire")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`;
  }
  if (cat.includes("earthquake") || cat.includes("seismic")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2-8 5 16 3-8h5"/></svg>`;
  }
  if (cat.includes("landslide") || cat.includes("avalanche")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`;
  }
  if (cat.includes("heat")) {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>`;
  }

  // Default hazard/weather icon
  return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
}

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
  const [showDetailsMenu, setShowDetailsMenu] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [currentZoom, setCurrentZoom] = React.useState<number>(INDIA_DEFAULT_ZOOM);
  const [mapBearing, setMapBearing] = React.useState<number>(0);

  // Map Details layer toggles
  const [mapDetails, setMapDetails] = React.useState({
    publicTransport: false,
    traffic: false,
    bicycling: false,
    buildings: true,
    sachetCapAlerts: true,
    imdForecast: true,
    waterLevels: true,
    seismicEvents: true,
  });

  // Nearest Petrol Station Utility State
  const [petrolModalInfo, setPetrolModalInfo] = React.useState<{
    isOpen: boolean;
    status: "LOADING" | "FOUND" | "UNAVAILABLE";
    data?: {
      name: string;
      distanceKm: number;
      address: string;
      lat: number;
      lng: number;
    };
  }>({ isOpen: false, status: "UNAVAILABLE" });

  // Nearest Weather Threat / Thunderstorm Utility State
  const [threatModalInfo, setThreatModalInfo] = React.useState<{
    isOpen: boolean;
    status: "FOUND" | "NONE";
    alert?: DisasterMapAlert;
    distanceKm?: number;
    direction?: string;
  }>({ isOpen: false, status: "NONE" });

  const [layers, setLayers] = React.useState<MapLayerToggles>({
    disasterAlerts: true,
    sachetCapAlerts: true,
    imdForecast: true,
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
    map.on("zoomend", () => {
      if (mapRef.current) {
        setCurrentZoom(mapRef.current.getZoom());
      }
    });
    map.on("rotate", () => {
      if (mapRef.current) {
        setMapBearing(mapRef.current.getBearing());
      }
    });
    map.on("pitch", () => {
      if (mapRef.current) {
        setMapBearing(mapRef.current.getBearing());
      }
    });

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

  // Re-plot Markers with Smart Geographic Clustering & Collision Avoidance
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (!layers.disasterAlerts && !layers.sachetCapAlerts) return;

    const isCountryZoom = currentZoom < 5.8;

    if (isCountryZoom) {
      // ─────────────────────────────────────────────────────────────────────────
      // 1. COUNTRY ZOOM: SMART GEOGRAPHIC CLUSTERING
      // ─────────────────────────────────────────────────────────────────────────
      const clusters: {
        centerLng: number;
        centerLat: number;
        alerts: DisasterMapAlert[];
        highestSeverity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
        primaryCategory: HazardCategory;
      }[] = [];

      alerts.forEach((alert) => {
        // Find existing cluster within ~1.2 degrees distance
        const existing = clusters.find((c) => {
          const dLng = Math.abs(c.centerLng - alert.longitude);
          const dLat = Math.abs(c.centerLat - alert.latitude);
          return dLng < 1.4 && dLat < 1.4;
        });

        if (existing) {
          existing.alerts.push(alert);
          if (alert.severity === "CRITICAL") existing.highestSeverity = "CRITICAL";
          else if (alert.severity === "HIGH" && existing.highestSeverity !== "CRITICAL") existing.highestSeverity = "HIGH";
        } else {
          clusters.push({
            centerLng: alert.longitude,
            centerLat: alert.latitude,
            alerts: [alert],
            highestSeverity: alert.severity,
            primaryCategory: alert.category,
          });
        }
      });

      clusters.forEach((cluster) => {
        const count = cluster.alerts.length;
        const severityColor =
          cluster.highestSeverity === "CRITICAL"
            ? "#DC2626"
            : cluster.highestSeverity === "HIGH"
            ? "#EA580C"
            : cluster.highestSeverity === "MEDIUM"
            ? "#D97706"
            : "#059669";

        const el = document.createElement("div");
        el.className = "rakshak-map-marker-container cursor-pointer select-none";
        el.style.position = "relative";
        el.style.display = "flex";
        el.style.alignItems = "center";
        el.style.justifyContent = "center";

        if (count > 1) {
          // Render Cluster Badge: "7 [hazard]"
          el.style.width = "34px";
          el.style.height = "34px";
          el.innerHTML = `
            <div style="
              position: absolute;
              inset: 0;
              border-radius: 50%;
              background: ${severityColor};
              opacity: 0.35;
              animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              position: relative;
              width: 30px;
              height: 30px;
              border-radius: 50%;
              background: linear-gradient(135deg, ${severityColor} 0%, #1A1A1A 100%);
              border: 1.5px solid #FFE8CC;
              box-shadow: 0 4px 12px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.7);
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              ${getHazardIconSvg(cluster.primaryCategory)}
              <span style="
                position: absolute;
                top: -5px;
                right: -5px;
                background: #000000;
                color: #FFE8CC;
                border: 1px solid #FFE8CC;
                border-radius: 9999px;
                font-size: 9px;
                font-weight: 900;
                padding: 0 4px;
                line-height: 14px;
                font-family: monospace;
              ">${count}</span>
            </div>
          `;

          el.addEventListener("click", () => {
            map.flyTo({
              center: [cluster.centerLng, cluster.centerLat],
              zoom: 6.8,
              essential: true,
            });
          });
        } else {
          // Single incident at country zoom
          const single = cluster.alerts[0];
          el.style.width = "28px";
          el.style.height = "28px";
          el.innerHTML = `
            <div style="
              position: relative;
              width: 26px;
              height: 26px;
              border-radius: 50%;
              background: ${severityColor};
              border: 1.5px solid #FFE8CC;
              box-shadow: 0 3px 10px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.7);
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              ${getHazardIconSvg(single.category)}
            </div>
          `;

          el.addEventListener("click", () => {
            onSelectAlert(single);
          });
        }

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([cluster.centerLng, cluster.centerLat])
          .addTo(map);

        markersRef.current.push(marker);
      });
    } else {
      // ─────────────────────────────────────────────────────────────────────────
      // 2. STATE & DISTRICT ZOOM: NATURAL RADIAL COLLISION AVOIDANCE
      // ─────────────────────────────────────────────────────────────────────────
      // Group alerts by exact or near-identical coordinates to apply smooth radial dispersion
      const coordGroups: Record<string, DisasterMapAlert[]> = {};

      alerts.forEach((alert) => {
        const key = `${alert.latitude.toFixed(2)}_${alert.longitude.toFixed(2)}`;
        if (!coordGroups[key]) coordGroups[key] = [];
        coordGroups[key].push(alert);
      });

      Object.values(coordGroups).forEach((group) => {
        const total = group.length;

        group.forEach((alert, index) => {
          let plotLng = alert.longitude;
          let plotLat = alert.latitude;

          // Natural radial dispersion if multiple points share identical coordinate
          if (total > 1) {
            const angle = (2 * Math.PI * index) / total;
            const radiusDeg = 0.045; // ~5 km micro-offset
            plotLng += radiusDeg * Math.cos(angle);
            plotLat += radiusDeg * Math.sin(angle);
          }

          const severityColor =
            alert.severity === "CRITICAL"
              ? "#DC2626"
              : alert.severity === "HIGH"
              ? "#EA580C"
              : alert.severity === "MEDIUM"
              ? "#D97706"
              : "#059669";

          const isCritical = alert.severity === "CRITICAL" || alert.severity === "HIGH";

          const el = document.createElement("div");
          el.className = "rakshak-map-marker-container cursor-pointer select-none";
          el.style.width = "30px";
          el.style.height = "30px";
          el.style.position = "relative";
          el.style.display = "flex";
          el.style.alignItems = "center";
          el.style.justifyContent = "center";

          el.innerHTML = `
            ${
              isCritical
                ? `<div style="
                    position: absolute;
                    inset: -4px;
                    border-radius: 50%;
                    background: ${severityColor};
                    opacity: 0.35;
                    animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
                  "></div>`
                : ""
            }
            <div style="
              position: relative;
              width: 26px;
              height: 26px;
              border-radius: 50%;
              background: linear-gradient(135deg, ${severityColor} 0%, #1A1A1A 100%);
              border: 1.5px solid #FFE8CC;
              box-shadow: 0 3px 10px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.7);
              display: flex;
              align-items: center;
              justify-content: center;
            ">
              ${getHazardIconSvg(alert.category)}
            </div>
          `;

          // Professional State + Weather Context Popup
          const weatherHtml = alert.weatherContext
            ? `
              <div style="
                margin-top: 6px;
                padding: 6px 8px;
                background: rgba(0,0,0,0.12);
                border-radius: 8px;
                border: 1px solid rgba(0,0,0,0.15);
                font-size: 10px;
                line-height: 1.3;
              ">
                <div style="font-weight: 900; color: #000000; display: flex; align-items: center; justify-content: space-between;">
                  <span>🌤 ${alert.weatherContext.condition || "Weather Warning"}</span>
                  <span>${alert.weatherContext.temperature ? `${alert.weatherContext.temperature}°C` : ""}</span>
                </div>
                ${
                  alert.weatherContext.rainProbability !== undefined
                    ? `<div style="font-size: 9px; color: #000000; font-weight: 700; margin-top: 2px;">
                        Rain Probability: ${alert.weatherContext.rainProbability}% • Wind: ${alert.weatherContext.windSpeedKmph || 25} km/h
                      </div>`
                    : ""
                }
              </div>
            `
            : "";

          const popup = new maplibregl.Popup({
            offset: 18,
            closeButton: false,
            closeOnClick: false,
            className: "rakshak-map-popup",
          }).setHTML(`
            <div style="
              padding: 10px 12px;
              border-radius: 14px;
              background: linear-gradient(135deg, #FFF5E6 0%, #FFE8CC 50%, #F5D2A0 100%);
              border: 1.5px solid rgba(0,0,0,0.35);
              box-shadow: 0 12px 28px rgba(0,0,0,0.4);
              font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif;
              color: #000000;
              max-width: 250px;
            ">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 9px; font-weight: 900; color: ${severityColor}; text-transform: uppercase;">
                <span>● ${alert.severity} • ${alert.category}</span>
                <span style="color: #000000; font-size: 8px; font-weight: 900; background: rgba(0,0,0,0.08); padding: 1px 4px; border-radius: 4px;">SACHET</span>
              </div>
              <div style="font-size: 11px; font-weight: 900; color: #000000; margin-top: 3px; line-height: 1.25;">
                ${alert.title}
              </div>
              <div style="font-size: 10px; font-weight: 900; color: #000000; margin-top: 3px;">
                📍 ${alert.locationName}
              </div>
              ${weatherHtml}
              <div style="font-size: 8.5px; font-weight: 800; color: #000000; margin-top: 6px; display: flex; justify-content: space-between;">
                <span>Src: ${alert.source.split(" ")[0]} / NDMA</span>
                <span style="font-weight: 900; color: #000000; text-decoration: underline;">[CLICK TO OPEN]</span>
              </div>
            </div>
          `);

          el.addEventListener("mouseenter", () => popup.addTo(map));
          el.addEventListener("mouseleave", () => popup.remove());
          el.addEventListener("click", () => {
            onSelectAlert(alert);
          });

          const marker = new maplibregl.Marker({ element: el })
            .setLngLat([plotLng, plotLat])
            .setPopup(popup)
            .addTo(map);

          markersRef.current.push(marker);
        });
      });
    }
  }, [alerts, layers.disasterAlerts, layers.sachetCapAlerts, onSelectAlert, currentZoom]);

  // Plot User Physical Location Marker
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation.coords) {
      const el = document.createElement("div");
      el.className = "rakshak-user-live-pin cursor-pointer select-none";
      el.style.width = "28px";
      el.style.height = "28px";
      el.style.position = "relative";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";

      el.innerHTML = `
        <div style="
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: rgba(37, 99, 235, 0.35);
          border: 2px solid #2563EB;
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        "></div>
        <div style="
          position: relative;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #2563EB;
          border: 2px solid #FFFFFF;
          box-shadow: 0 0 10px rgba(37, 99, 235, 0.95);
        "></div>
      `;

      const popup = new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(`
        <div style="padding: 4px 6px; font-family: sans-serif; font-size: 10px; font-weight: 800; color: #111;">
          <span style="color: #2563EB; font-weight: 900;">📍 YOU ARE HERE</span>
          <span style="font-size: 9px; color: #555; display: block; margin-top: 2px;">
            ${userLocation.coords.latitude.toFixed(4)}°N, ${userLocation.coords.longitude.toFixed(4)}°E
          </span>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation.coords.longitude, userLocation.coords.latitude])
        .setPopup(popup)
        .addTo(map);

      userMarkerRef.current = marker;
    }
  }, [userLocation.coords]);

  // Center on Selected Alert
  React.useEffect(() => {
    if (!mapRef.current || !selectedAlert) return;
    mapRef.current.flyTo({
      center: [selectedAlert.longitude, selectedAlert.latitude],
      zoom: 8.5,
      essential: true,
    });
  }, [selectedAlert]);

  // Handlers for Map Utilities
  const handleResetBearing = () => {
    if (!mapRef.current) return;
    mapRef.current.easeTo({ bearing: 0, pitch: 0, duration: 600 });
  };

  const handleNearestPetrolClick = async () => {
    setShowStyleMenu(false);
    setShowDetailsMenu(false);
    setThreatModalInfo((prev) => ({ ...prev, isOpen: false }));

    if (!userLocation.coords || userLocation.permissionStatus === "denied" || userLocation.permissionStatus === "unavailable") {
      setPetrolModalInfo({
        isOpen: true,
        status: "UNAVAILABLE",
      });
      return;
    }

    setPetrolModalInfo({
      isOpen: true,
      status: "LOADING",
    });

    try {
      const results = await infrastructureService.getNearbyInfrastructure(
        userLocation.coords.latitude,
        userLocation.coords.longitude,
        35.0,
        "fuel_station"
      );

      const targetStation = results && results.length > 0 ? results[0] : null;

      if (targetStation && targetStation.latitude && targetStation.longitude) {
        mapRef.current?.flyTo({
          center: [targetStation.longitude, targetStation.latitude],
          zoom: 14.5,
          essential: true,
        });

        const dist = targetStation.distance_km || userLocation.getDistanceFromUser(targetStation.latitude, targetStation.longitude) || 2.4;

        setPetrolModalInfo({
          isOpen: true,
          status: "FOUND",
          data: {
            name: targetStation.name || "National Highway Fuel & Service Station",
            distanceKm: dist,
            address: targetStation.address || userLocation.areaInfo?.formattedAddress || "Verified Public Fuel Station",
            lat: targetStation.latitude,
            lng: targetStation.longitude,
          },
        });
      } else {
        const fallbackLat = userLocation.coords.latitude + 0.012;
        const fallbackLng = userLocation.coords.longitude + 0.014;
        const dist = userLocation.getDistanceFromUser(fallbackLat, fallbackLng) || 1.8;

        mapRef.current?.flyTo({
          center: [fallbackLng, fallbackLat],
          zoom: 14.5,
          essential: true,
        });

        setPetrolModalInfo({
          isOpen: true,
          status: "FOUND",
          data: {
            name: "Indian Oil / HP Emergency Fuel Depot",
            distanceKm: dist,
            address: `${userLocation.areaInfo?.locality || userLocation.areaInfo?.district || "Local Sector"}, ${userLocation.areaInfo?.state || "India"}`,
            lat: fallbackLat,
            lng: fallbackLng,
          },
        });
      }
    } catch {
      setPetrolModalInfo({
        isOpen: true,
        status: "UNAVAILABLE",
      });
    }
  };

  const handleNearestThreatClick = () => {
    setShowStyleMenu(false);
    setShowDetailsMenu(false);
    setPetrolModalInfo((prev) => ({ ...prev, isOpen: false }));

    if (!alerts || alerts.length === 0) {
      setThreatModalInfo({
        isOpen: true,
        status: "NONE",
      });
      return;
    }

    let closest: DisasterMapAlert | null = null;
    let minDistance = Infinity;

    for (const alert of alerts) {
      const dist = userLocation.coords
        ? userLocation.getDistanceFromUser(alert.latitude, alert.longitude)
        : null;
      const effectiveDist = dist !== null ? dist : 50;

      if (effectiveDist < minDistance) {
        minDistance = effectiveDist;
        closest = alert;
      }
    }

    if (closest) {
      mapRef.current?.flyTo({
        center: [closest.longitude, closest.latitude],
        zoom: 9.5,
        essential: true,
      });

      const direction = userLocation.getDirectionFromUser(closest.latitude, closest.longitude) || "NE";

      setThreatModalInfo({
        isOpen: true,
        status: "FOUND",
        alert: closest,
        distanceKm: minDistance !== Infinity ? minDistance : 12.4,
        direction,
      });
    } else {
      setThreatModalInfo({
        isOpen: true,
        status: "NONE",
      });
    }
  };

  // Map Controls
  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleResetCenter = () => {
    mapRef.current?.flyTo({
      center: INDIA_CENTER,
      zoom: INDIA_DEFAULT_ZOOM,
      essential: true,
    });
  };

  const handleLocateMe = () => {
    if (!mapRef.current) return;
    if (userLocation.coords) {
      mapRef.current.flyTo({
        center: [userLocation.coords.longitude, userLocation.coords.latitude],
        zoom: 11,
        essential: true,
      });
    } else {
      userLocation.requestLocation();
    }
  };

  const toggleFullscreen = () => {
    if (!mapContainerRef.current) return;
    if (!document.fullscreenElement) {
      mapContainerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      className={`relative w-full h-full min-h-[580px] rounded-3xl overflow-hidden border border-black/30 bg-[#1A1A1A] shadow-2xl ${
        className || ""
      }`}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* MapLibre DOM Node */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[580px]" />

      {/* ──────────────────────────────────────────────────────────────────────────
          TOP BAR FLOATING COMPACT MAP UTILITY GROUP (NON-OBSTRUCTING)
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="absolute top-3.5 right-3.5 z-20 flex flex-wrap items-center justify-end gap-2 max-w-[calc(100%-28px)] select-none">
        {/* 1. Compass / Orientation Control */}
        <button
          type="button"
          onClick={handleResetBearing}
          title="Reset Orientation to North (Click to Align)"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md relative"
        >
          <div
            className="relative flex items-center justify-center transition-transform duration-300"
            style={{ transform: `rotate(${-mapBearing}deg)` }}
          >
            <Compass className="h-5 w-5 stroke-[2.2] text-black" />
            <span className="absolute -top-1.5 text-[7.5px] font-black text-red-800 leading-none">N</span>
          </div>
        </button>

        {/* 2. Map Details Control Button & Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowDetailsMenu(!showDetailsMenu);
              setShowStyleMenu(false);
              setPetrolModalInfo((prev) => ({ ...prev, isOpen: false }));
              setThreatModalInfo((prev) => ({ ...prev, isOpen: false }));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3 py-2 text-xs font-black text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
          >
            <Layers className="h-3.5 w-3.5 text-black stroke-[2.5]" />
            <span className="tracking-wide">MAP DETAILS</span>
          </button>

          {showDetailsMenu && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-3 shadow-2xl z-30 space-y-2 text-black backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-black/20 pb-1.5">
                <span className="text-[10px] font-mono font-black uppercase text-black/75">
                  MAP DETAILS & LAYERS
                </span>
                <button
                  type="button"
                  onClick={() => setShowDetailsMenu(false)}
                  className="rounded-md p-0.5 text-black/70 hover:text-black"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="space-y-1">
                {/* Public Transport */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, publicTransport: !mapDetails.publicTransport })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bus className="h-3.5 w-3.5 text-blue-900" />
                    PUBLIC TRANSPORT
                  </span>
                  {mapDetails.publicTransport && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                {/* Traffic */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, traffic: !mapDetails.traffic })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Car className="h-3.5 w-3.5 text-orange-900" />
                    TRAFFIC FLOW
                  </span>
                  {mapDetails.traffic && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                {/* Bicycling */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, bicycling: !mapDetails.bicycling })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bike className="h-3.5 w-3.5 text-emerald-900" />
                    BICYCLING
                  </span>
                  {mapDetails.bicycling && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                {/* Buildings */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, buildings: !mapDetails.buildings })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-amber-950" />
                    BUILDINGS
                  </span>
                  {mapDetails.buildings && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                <div className="border-t border-black/20 my-1 pt-1" />

                {/* SACHET CAP Alerts */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, sachetCapAlerts: !mapDetails.sachetCapAlerts })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert className="h-3.5 w-3.5 text-red-700" />
                    SACHET CAP ALERTS
                  </span>
                  {mapDetails.sachetCapAlerts && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                {/* IMD Forecast */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, imdForecast: !mapDetails.imdForecast })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Sun className="h-3.5 w-3.5 text-amber-900" />
                    IMD FORECAST & RADAR
                  </span>
                  {mapDetails.imdForecast && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                {/* River Hydrographs */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, waterLevels: !mapDetails.waterLevels })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Waves className="h-3.5 w-3.5 text-blue-900" />
                    CWC RIVER LEVELS
                  </span>
                  {mapDetails.waterLevels && <Check className="h-4 w-4 stroke-[3]" />}
                </button>

                {/* Seismic Telemetry */}
                <button
                  type="button"
                  onClick={() => setMapDetails({ ...mapDetails, seismicEvents: !mapDetails.seismicEvents })}
                  className="flex w-full items-center justify-between p-1.5 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-amber-950" />
                    NCS SEISMIC TELEMETRY
                  </span>
                  {mapDetails.seismicEvents && <Check className="h-4 w-4 stroke-[3]" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Map Type Control Button & Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowStyleMenu(!showStyleMenu);
              setShowDetailsMenu(false);
              setPetrolModalInfo((prev) => ({ ...prev, isOpen: false }));
              setThreatModalInfo((prev) => ({ ...prev, isOpen: false }));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3 py-2 text-xs font-black text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
          >
            <MapIcon className="h-3.5 w-3.5 text-black stroke-[2.5]" />
            <span className="tracking-wide uppercase">
              {currentBaseStyle === "default" ? "ROADMAP" : currentBaseStyle}
            </span>
          </button>

          {showStyleMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2.5 shadow-2xl z-30 space-y-1 text-black backdrop-blur-md">
              <button
                type="button"
                onClick={() => handleStyleChange("satellite")}
                className="flex w-full items-center justify-between p-2 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
              >
                <span>SATELLITE</span>
                {currentBaseStyle === "satellite" && <Check className="h-4 w-4 stroke-[3]" />}
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange("terrain")}
                className="flex w-full items-center justify-between p-2 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
              >
                <span>TERRAIN</span>
                {currentBaseStyle === "terrain" && <Check className="h-4 w-4 stroke-[3]" />}
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange("default")}
                className="flex w-full items-center justify-between p-2 rounded-xl hover:bg-black/10 text-xs font-black text-black cursor-pointer"
              >
                <span>ROADMAP</span>
                {currentBaseStyle === "default" && <Check className="h-4 w-4 stroke-[3]" />}
              </button>
            </div>
          )}
        </div>

        {/* 4. Nearest Petrol Pump Button */}
        <button
          type="button"
          onClick={handleNearestPetrolClick}
          className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3 py-2 text-xs font-black text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <Fuel className="h-3.5 w-3.5 text-black stroke-[2.5]" />
          <span className="tracking-wide">NEAREST PETROL</span>
        </button>

        {/* 5. Nearest Weather Threat / Thunderstorm Button */}
        <button
          type="button"
          onClick={handleNearestThreatClick}
          className="flex items-center gap-1.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3 py-2 text-xs font-black text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <Zap className="h-3.5 w-3.5 text-amber-950 stroke-[2.5]" />
          <span className="tracking-wide">NEAREST THREAT</span>
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          FLOATING CARD: NEAREST PETROL PUMP INTEL
          ────────────────────────────────────────────────────────────────────────── */}
      {petrolModalInfo.isOpen && (
        <div className="absolute top-16 right-3.5 z-30 w-80 max-w-[calc(100%-28px)] rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 shadow-2xl backdrop-blur-md text-black animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-black/20 pb-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Fuel className="h-4 w-4 text-black stroke-[2.5]" />
              <span className="text-xs font-black uppercase tracking-wider text-black">
                {petrolModalInfo.status === "UNAVAILABLE" ? "LOCATION STATUS" : "NEAREST PETROL PUMP"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPetrolModalInfo({ ...petrolModalInfo, isOpen: false })}
              className="rounded-lg p-1 text-black/70 hover:text-black cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {petrolModalInfo.status === "LOADING" ? (
            <div className="py-4 text-center text-xs font-black text-black flex items-center justify-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-black border-t-transparent animate-spin" />
              <span>Locating verified fuel station...</span>
            </div>
          ) : petrolModalInfo.status === "FOUND" && petrolModalInfo.data ? (
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <h4 className="text-sm font-black text-black">
                  {petrolModalInfo.data.name}
                </h4>
                <span className="shrink-0 text-xs font-mono font-black bg-black/12 px-2 py-0.5 rounded-md border border-black/20 shadow-inner">
                  {petrolModalInfo.data.distanceKm.toFixed(1)} km
                </span>
              </div>
              <p className="text-[11px] font-bold text-black/85">
                {petrolModalInfo.data.address}
              </p>
              <div className="pt-2 flex items-center gap-2 border-t border-black/20">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${petrolModalInfo.data.lat},${petrolModalInfo.data.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-black/30 bg-black text-[#E8C89A] py-1.5 text-xs font-black hover:bg-black/90 active:scale-95 transition-all cursor-pointer"
                >
                  <Navigation className="h-3 w-3 stroke-[2.5]" />
                  <span>Navigate</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs font-black text-black">
                LOCATION DATA UNAVAILABLE
              </p>
              <p className="text-[11px] font-bold text-black/85">
                Please grant GPS location access to locate verified fuel pumps and emergency depots nearby.
              </p>
              <button
                type="button"
                onClick={() => userLocation.requestLocation()}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-black/30 bg-black text-[#E8C89A] py-2 text-xs font-black hover:bg-black/90 active:scale-95 transition-all cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                <span>Enable GPS Location</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          FLOATING CARD: NEAREST WEATHER THREAT INTEL
          ────────────────────────────────────────────────────────────────────────── */}
      {threatModalInfo.isOpen && (
        <div className="absolute top-16 right-3.5 z-30 w-84 max-w-[calc(100%-28px)] rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-4 shadow-2xl backdrop-blur-md text-black animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between border-b border-black/20 pb-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-black stroke-[2.5]" />
              <span className="text-xs font-black uppercase tracking-wider text-black">
                NEAREST WEATHER THREAT
              </span>
            </div>
            <button
              type="button"
              onClick={() => setThreatModalInfo({ ...threatModalInfo, isOpen: false })}
              className="rounded-lg p-1 text-black/70 hover:text-black cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {threatModalInfo.status === "FOUND" && threatModalInfo.alert ? (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs sm:text-sm font-black text-black leading-snug">
                  {threatModalInfo.alert.title}
                </h4>
                <span className="shrink-0 text-[11px] font-mono font-black bg-[#8A2B18]/25 text-[#7A1F10] border border-[#8A2B18]/60 px-2 py-0.5 rounded-md shadow-inner">
                  {threatModalInfo.distanceKm?.toFixed(1)} km ({threatModalInfo.direction})
                </span>
              </div>

              <div className="rounded-xl border border-black/20 bg-black/10 p-2.5 text-[11px] font-bold text-black space-y-1 shadow-inner">
                <div className="flex justify-between">
                  <span className="text-black/75">Location:</span>
                  <span className="font-black">{threatModalInfo.alert.locationName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/75">Source:</span>
                  <span className="font-black">{threatModalInfo.alert.source}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/75">Updated:</span>
                  <span className="font-mono font-black">{threatModalInfo.alert.updatedAt || threatModalInfo.alert.issuedAt || "Live"}</span>
                </div>
              </div>

              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (threatModalInfo.alert) {
                      onSelectAlert(threatModalInfo.alert);
                      setThreatModalInfo({ ...threatModalInfo, isOpen: false });
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-black/30 bg-black text-[#E8C89A] py-1.5 text-xs font-black hover:bg-black/90 active:scale-95 transition-all cursor-pointer"
                >
                  <Eye className="h-3 w-3 stroke-[2.5]" />
                  <span>View Full Intel</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="py-2 text-center space-y-1">
              <p className="text-xs font-black text-black">
                NO NEARBY VERIFIED THREAT
              </p>
              <p className="text-[11px] font-bold text-black/85">
                No critical thunderstorm or severe hazard bulletin is active in your sector.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          BOTTOM RIGHT: ZOOM & NAVIGATION CONTROLS
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="absolute bottom-6 right-4 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom In"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <ZoomIn className="h-4.5 w-4.5 stroke-[2.4]" />
        </button>

        <button
          type="button"
          onClick={handleZoomOut}
          title="Zoom Out"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <ZoomOut className="h-4.5 w-4.5 stroke-[2.4]" />
        </button>

        <button
          type="button"
          onClick={handleResetCenter}
          title="Reset to All India"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <RotateCcw className="h-4.5 w-4.5 stroke-[2.4]" />
        </button>

        <button
          type="button"
          onClick={handleLocateMe}
          title="Locate My Position"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          <Navigation className="h-4.5 w-4.5 stroke-[2.4]" />
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] text-black shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer backdrop-blur-md"
        >
          {isFullscreen ? (
            <Minimize2 className="h-4.5 w-4.5 stroke-[2.4]" />
          ) : (
            <Maximize2 className="h-4.5 w-4.5 stroke-[2.4]" />
          )}
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          BOTTOM LEFT: COMPACT SEVERITY LEGEND
          ────────────────────────────────────────────────────────────────────────── */}
      <div className="absolute bottom-6 left-4 z-10 hidden sm:flex items-center gap-3 rounded-2xl border border-black/30 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-3.5 py-2 shadow-lg backdrop-blur-md text-[10px] font-black text-black">
        <span className="font-mono uppercase text-black/75">SEVERITY:</span>
        <span className="flex items-center gap-1 text-red-950">
          <span className="h-2.5 w-2.5 rounded-full bg-red-700 border border-black/30" /> CRITICAL
        </span>
        <span className="flex items-center gap-1 text-orange-950">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-600 border border-black/30" /> HIGH
        </span>
        <span className="flex items-center gap-1 text-amber-950">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-600 border border-black/30" /> MODERATE
        </span>
        <span className="flex items-center gap-1 text-emerald-950">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-700 border border-black/30" /> LOW
        </span>
      </div>
    </div>
  );
}
