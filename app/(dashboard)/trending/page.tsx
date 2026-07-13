import { TrendingUp } from "lucide-react";

import { PlaceholderPage } from "@/components/shared/placeholder-page";

export default function TrendingPage() {
  return (
    <PlaceholderPage
      title="Trending"
      icon={TrendingUp}
      description="Topics and stories climbing fastest in trend score right now."
    />
  );
}
