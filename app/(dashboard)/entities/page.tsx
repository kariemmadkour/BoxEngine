import { Users } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function EntitiesPage() {
  const tNav = await getTranslations("nav");
  const tPlaceholders = await getTranslations("placeholders");
  return (
    <PlaceholderPage
      title={tNav("entities")}
      icon={Users}
      description={tPlaceholders("entities")}
    />
  );
}
