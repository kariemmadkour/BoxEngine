import { Building2 } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function CompaniesPage() {
  const tNav = await getTranslations("nav");
  const tPlaceholders = await getTranslations("placeholders");
  return (
    <PlaceholderPage
      title={tNav("companies")}
      icon={Building2}
      description={tPlaceholders("companies")}
    />
  );
}
