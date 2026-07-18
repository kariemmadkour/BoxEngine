import { TrendingUp } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function TrendingPage() {
  const tNav = await getTranslations("nav");
  const tPlaceholders = await getTranslations("placeholders");
  return (
    <PlaceholderPage
      title={tNav("trending")}
      icon={TrendingUp}
      description={tPlaceholders("trending")}
    />
  );
}
