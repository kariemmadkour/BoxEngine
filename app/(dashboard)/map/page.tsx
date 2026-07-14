"use client";

import { Globe2 } from "lucide-react";
import { useState } from "react";

import { FilterBar } from "@/components/filters/filter-bar";
import { CountryPanel } from "@/components/map/country-panel";
import { WorldMap } from "@/components/map/world-map";
import { DEFAULT_FILTER_STATE, type FilterState } from "@/lib/filters/types";
import { COUNTRIES, type CountryInfo } from "@/lib/mock/countries";

export default function MapPage() {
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
        <h1 className="text-text-primary text-xl font-semibold">World Map</h1>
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
