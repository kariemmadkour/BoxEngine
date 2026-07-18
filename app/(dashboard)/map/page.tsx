"use client";

import { Globe2 } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState } from "react";

import { FilterBar } from "@/components/filters/filter-bar";
import { CountryPanel } from "@/components/map/country-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/filters/types";
import { COUNTRIES, type CountryInfo } from "@/lib/mock/countries";

// Mapbox GL is one of the heaviest deps in the app and is entirely
// client-only (WebGL canvas) -- defer its JS until this route actually
// mounts rather than bundling it eagerly.
const WorldMap = dynamic(
  () => import("@/components/map/world-map").then((mod) => mod.WorldMap),
  { ssr: false, loading: () => <Skeleton className="h-[500px] rounded-panel" /> },
);

export default function MapPage() {
  const t = useTranslations("map");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo | null>(
    null,
  );

  const filteredCountries =
    filters.region === "all"
      ? COUNTRIES
      : COUNTRIES.filter((c) => c.region === filters.region);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col gap-4">
      <div className="flex items-center gap-2">
        <Globe2 className="text-text-primary size-5" aria-hidden="true" />
        <h1 className="text-text-primary text-xl font-semibold">{t("title")}</h1>
      </div>

      <FilterBar value={filters} onChange={setFilters} />

      <WorldMap
        countries={filteredCountries}
        onSelectCountry={setSelectedCountry}
      />

      <CountryPanel
        country={selectedCountry}
        onOpenChange={(open) => !open && setSelectedCountry(null)}
      />
    </div>
  );
}
