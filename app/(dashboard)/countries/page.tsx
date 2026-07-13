import { Flag } from "lucide-react";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default function CountriesPage() {
  return (
    <PlaceholderPage
      title="Countries"
      icon={Flag}
      description="Coverage grouped by country, sourced from every connected region."
    />
  );
}
