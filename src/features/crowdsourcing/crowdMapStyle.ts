import type { StyleSpecification } from "maplibre-gl";

export const DARK_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    "base-raster-source": {
      type: "raster",
      tiles: [
        "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "OpenStreetMap CartoDB",
    },
  },
  layers: [
    {
      id: "base-raster-layer",
      type: "raster",
      source: "base-raster-source",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};
