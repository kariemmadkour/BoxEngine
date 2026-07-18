import { Trophy } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function SportsPage() {
  const tNav = await getTranslations("nav");
  const tPlaceholders = await getTranslations("placeholders");
  return (
    <PlaceholderPage
      title={tNav("sports")}
      icon={Trophy}
      description={tPlaceholders("sports")}
    />
  );
}
