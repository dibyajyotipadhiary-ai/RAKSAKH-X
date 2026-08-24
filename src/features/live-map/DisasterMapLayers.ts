import type { StyleSpecification } from "maplibre-gl";

// 1. Default Clean Light / Street (CartoDB Positron / Voyager)
export const DEFAULT_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "carto-voyager": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors, © CARTO",
    },
  },
  layers: [
    {
      id: "base-carto-layer",
      type: "raster",
      source: "carto-voyager",
      minzoom: 0,
      maxzoom: 20,
    },
  ],
};

// 2. Satellite Aerial with Permanent Road & Vector Reference Overlays
export const SATELLITE_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "esri-satellite": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution: "Tiles © Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
    },
    "esri-reference-boundaries": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution: "Boundaries © Esri",
    },
    "carto-vector-labels": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
        "https://b.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
        "https://c.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}@2x.png",
      ],
      tileSize: 256,
      attribution: "© CARTO, © OpenStreetMap",
    },
  },
  layers: [
    {
      id: "base-satellite-layer",
      type: "raster",
      source: "esri-satellite",
      minzoom: 0,
      maxzoom: 20,
    },
    {
      id: "base-boundaries-layer",
      type: "raster",
      source: "esri-reference-boundaries",
      minzoom: 0,
      maxzoom: 20,
    },
    {
      id: "base-vector-labels-layer",
      type: "raster",
      source: "carto-vector-labels",
      minzoom: 0,
      maxzoom: 20,
    },
  ],
};

// 3. Terrain Relief (OpenTopoMap / USGS Relief)
export const TERRAIN_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "opentopo-terrain": {
      type: "raster",
      tiles: [
        "https://a.tile.opentopomap.org/{z}/{x}/{y}.png",
        "https://b.tile.opentopomap.org/{z}/{x}/{y}.png",
        "https://c.tile.opentopomap.org/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap (CC-BY-SA)",
    },
  },
  layers: [
    {
      id: "base-terrain-layer",
      type: "raster",
      source: "opentopo-terrain",
      minzoom: 0,
      maxzoom: 18,
    },
  ],
};
