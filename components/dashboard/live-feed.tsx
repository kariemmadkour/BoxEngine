import { FeedItem } from "@/components/dashboard/feed-item";
import { GlassCard } from "@/components/shared/glass-card";
import { MOCK_ARTICLES } from "@/lib/mock/articles";

const CLUSTER_SIZE_BY_ID: Record<string, number> = {
  "mock-2": 14,
  "mock-9": 7,
  "mock-3": 5,
};

function LiveFeed() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-text-primary text-sm font-semibold">
          Live intelligence feed
        </h2>
        <span className="relative flex size-1.5">
          <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-75" />
          <span className="bg-success relative inline-flex size-1.5 rounded-full" />
        </span>
      </div>

      <GlassCard padding="none" className="max-h-[640px] overflow-y-auto">
        {MOCK_ARTICLES.map((article) => (
          <FeedItem
            key={article.id}
            article={article}
            clusterSize={CLUSTER_SIZE_BY_ID[article.id]}
          />
        ))}
      </GlassCard>
    </section>
  );
}

export { LiveFeed };
