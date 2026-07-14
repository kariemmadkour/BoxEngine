"use client";

import mapboxgl, { type MapMouseEvent } from "mapbox-gl";
import { useEffect, useRef, useState } from "react";

import { COUNTRIES, type CountryInfo } from "@/lib/mock/countries";
import { useTheme } from "@/lib/hooks/use-theme";

import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

const SOURCE_ID = "country-density";
const GLOW_LAYER_ID = "country-glow";
const CORE_LAYER_ID = "country-core";

function toFeatureCollection(
  countries: CountryInfo[],
): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: countries.map((c) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [c.lon, c.lat] },
      properties: { code: c.code, name: c.name, density: c.density },
    })),
  };
}

function styleUrl(theme: "light" | "dark") {
  return theme === "dark"
    ? "mapbox://styles/mapbox/dark-v11"
    : "mapbox://styles/mapbox/light-v11";
}

function addDataLayers(map: mapboxgl.Map, countries: CountryInfo[]) {
  if (map.getSource(SOURCE_ID)) return;

  map.addSource(SOURCE_ID, {
    type: "geojson",
    data: toFeatureCollection(countries),
  });

  // Soft outer glow, radius/opacity driven by density
  map.addLayer({
    id: GLOW_LAYER_ID,
    type: "circle",
    source: SOURCE_ID,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["get", "density"],
        0,
        6,
        100,
        34,
      ],
      "circle-color": [
        "interpolate",
        ["linear"],
        ["get", "density"],
        0,
        "#3b82f6",
        50,
        "#f59e0b",
        100,
        "#ef4444",
      ],
      "circle-opacity": 0.18,
      "circle-blur": 1,
    },
  });

  // Sharp core dot
  map.addLayer({
    id: CORE_LAYER_ID,
    type: "circle",
    source: SOURCE_ID,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["get", "density"],
        0,
        3,
        100,
        11,
      ],
      "circle-color": [
        "interpolate",
        ["linear"],
        ["get", "density"],
        0,
        "#3b82f6",
        50,
        "#f59e0b",
        100,
        "#ef4444",
      ],
      "circle-opacity": 0.85,
      "circle-stroke-width": 1,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-opacity": 0.4,
    },
  });
}

interface WorldMapProps {
  countries?: CountryInfo[];
  onSelectCountry: (country: CountryInfo) => void;
}

function WorldMap({ countries = COUNTRIES, onSelectCountry }: WorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const { theme } = useTheme();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!MAPBOX_TOKEN || !containerRef.current) return;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: styleUrl(theme),
      center: [15, 20],
      zoom: 1.4,
      attributionControl: false,
    });
    mapRef.current = map;

    map.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      "top-right",
    );
    map.addControl(new mapboxgl.AttributionControl({ compact: true }));

    function handleLoad() {
      addDataLayers(map, countries);
      setLoaded(true);
    }

    map.on("load", handleLoad);

    map.on("click", CORE_LAYER_ID, (e: MapMouseEvent) => {
      const feature = e.features?.[0];
      const code = feature?.properties?.code as string | undefined;
      const country = countries.find((c) => c.code === code);
      if (country) onSelectCountry(country);
    });

    map.on("mouseenter", CORE_LAYER_ID, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", CORE_LAYER_ID, () => {
      map.getCanvas().style.cursor = "";
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap style on theme change, then re-add custom layers once the new style loads.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;
    map.setStyle(styleUrl(theme));
    map.once("style.load", () => addDataLayers(map, countries));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  // Live pulse: every few seconds, flash a random country to simulate new events.
  useEffect(() => {
    if (!loaded) return;
    const interval = setInterval(() => {
      const map = mapRef.current;
      if (!map) return;
      const country = countries[Math.floor(Math.random() * countries.length)];
      const el = document.createElement("div");
      el.className = "map-pulse-marker";
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat([country.lon, country.lat])
        .addTo(map);
      setTimeout(() => marker.remove(), 1800);
    }, 2500);
    return () => clearInterval(interval);
  }, [loaded, countries]);

  if (!MAPBOX_TOKEN) {
    return (
      <div className="rounded-panel border-border bg-surface-solid flex flex-1 flex-col items-center justify-center gap-2 border border-dashed p-12 text-center">
        <p className="text-text-primary text-sm font-medium">
          Mapbox token not configured
        </p>
        <p className="text-text-secondary max-w-sm text-sm">
          Set{" "}
          <code className="bg-surface-hover rounded px-1.5 py-0.5 font-mono text-xs">
            NEXT_PUBLIC_MAPBOX_TOKEN
          </code>{" "}
          in .env.local to enable the live map. Everything else on this page —
          filters, the country panel, and the data layer — is already wired.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-panel border-border relative flex-1 overflow-hidden border">
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  );
}

export { WorldMap };
