import * as React from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Point } from "geojson";
import { DARK_MAP_STYLE } from "./crowdMapStyle";
import type { CrowdReportItem } from "./types";
import { useUserLocation } from "@/hooks/useUserLocation";

interface CrowdReportMapProps {
  reports: CrowdReportItem[];
  onSelectReport: (report: CrowdReportItem) => void;
  className?: string;
}

export function CrowdReportMap({ reports, onSelectReport, className }: CrowdReportMapProps) {
  const userLocation = useUserLocation();
  const mapContainerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<maplibregl.Map | null>(null);
  const userMarkerRef = React.useRef<maplibregl.Marker | null>(null);

  // Convert reports into GeoJSON FeatureCollection
  const geojson = React.useMemo(() => {
    return {
      type: "FeatureCollection" as const,
      features: reports.map((r) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [r.coordinates.lng, r.coordinates.lat],
        },
        properties: { ...r },
      })),
    };
  }, [reports]);

  React.useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialCenter: [number, number] = userLocation.coords
      ? [userLocation.coords.longitude, userLocation.coords.latitude]
      : [78.9629, 20.5937];
    const initialZoom = userLocation.coords ? 7 : 4.5;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: DARK_MAP_STYLE,
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 3,
      maxZoom: 18,
      attributionControl: false,
    });

    map.on("load", () => {
      // Add clustered GeoJSON source
      map.addSource("crowd-reports-source", {
        type: "geojson",
        data: geojson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50,
      });

      // Cluster Circle Layer
      map.addLayer({
        id: "crowd-clusters",
        type: "circle",
        source: "crowd-reports-source",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": [
            "step",
            ["get", "point_count"],
            "hsl(142, 55%, 48%)",
            5,
            "hsl(210, 90%, 58%)",
            15,
            "hsl(0, 85%, 58%)",
          ],
          "circle-radius": ["step", ["get", "point_count"], 18, 5, 24, 15, 30],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });

      // Cluster Count Text
      map.addLayer({
        id: "crowd-cluster-count",
        type: "symbol",
        source: "crowd-reports-source",
        filter: ["has", "point_count"],
        layout: {
          "text-field": "{point_count_abbreviated}",
          "text-font": ["Metropolis Regular", "Arial Unicode MS Regular"],
          "text-size": 12,
        },
        paint: { "text-color": "#ffffff" },
      });

      // Unclustered Report Points
      map.addLayer({
        id: "crowd-unclustered",
        type: "circle",
        source: "crowd-reports-source",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": "#10b981",
          "circle-radius": 8,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });

      // Interactions
      map.on("click", "crowd-clusters", async (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ["crowd-clusters"] });
        const clusterId = features[0]?.properties?.cluster_id;
        const source = map.getSource("crowd-reports-source") as maplibregl.GeoJSONSource;

        if (clusterId !== undefined && source) {
          try {
            const zoom = await source.getClusterExpansionZoom(clusterId);
            const geom = features[0].geometry as Point;
            map.easeTo({ center: geom.coordinates as [number, number], zoom });
          } catch (err) {
            console.error("Error expanding cluster:", err);
          }
        }
      });

      map.on("click", "crowd-unclustered", (e) => {
        const feature = e.features?.[0];
        if (feature) {
          onSelectReport(feature.properties as any);
        }
      });

      map.on("mouseenter", "crowd-clusters", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "crowd-clusters", () => {
        map.getCanvas().style.cursor = "";
      });
      map.on("mouseenter", "crowd-unclustered", () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", "crowd-unclustered", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    mapRef.current = map;
    return () => map.remove();
  }, [geojson, onSelectReport]);

  // Sync User Location Pulse Pin
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation.coords) {
      const el = document.createElement("div");
      el.className = "crowd-user-live-pin";
      el.style.width = "28px";
      el.style.height = "28px";
      el.style.position = "relative";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.cursor = "pointer";

      el.innerHTML = `
        <div style="
          position: absolute;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(37, 99, 235, 0.4);
          border: 1.5px solid #2563EB;
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        "></div>
        <div style="
          position: relative;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #2563EB;
          border: 2px solid #FFFFFF;
          box-shadow: 0 0 10px rgba(37, 99, 235, 0.9);
        "></div>
      `;

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([userLocation.coords.longitude, userLocation.coords.latitude])
        .addTo(map);

      userMarkerRef.current = marker;
    }
  }, [userLocation.coords]);

  return (
    <div className={`relative h-full w-full overflow-hidden ${className ?? ""}`}>
      <div ref={mapContainerRef} className="h-full w-full bg-background" />
    </div>
  );
}