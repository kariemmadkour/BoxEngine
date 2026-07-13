import { Hero } from "@/components/dashboard/hero";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { LiveFeed } from "@/components/dashboard/live-feed";

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-10">
      <Hero />
      <KpiGrid />
      <LiveFeed />
    </div>
  );
}
