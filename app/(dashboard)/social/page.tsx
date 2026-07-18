import { MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default async function SocialSignalsPage() {
  const tNav = await getTranslations("nav");
  const tPlaceholders = await getTranslations("placeholders");
  return (
    <PlaceholderPage
      title={tNav("social")}
      icon={MessageCircle}
      description={tPlaceholders("social")}
    />
  );
}
