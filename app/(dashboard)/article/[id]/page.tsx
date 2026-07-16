"use client";

import { ArrowLeft, ListChecks, Link2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";

import { ArticleHero } from "@/components/article/article-hero";
import { ArticleMetadata } from "@/components/article/article-metadata";
import { EntityChips } from "@/components/article/entity-chips";
import { RelatedStories } from "@/components/article/related-stories";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { GlassCard } from "@/components/shared/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryIdByLabel } from "@/config/categories";
import { useArticle, useArticles } from "@/lib/hooks/use-articles";
import { getMockArticleById, MOCK_ARTICLES } from "@/lib/mock/articles";

// ReactFlow is a large client-only graph-rendering lib -- defer its JS
// until an article that actually has a cluster to show mounts it.
const ArticleClusterEmbed = dynamic(
  () => import("@/components/article/article-cluster-embed").then((mod) => mod.ArticleClusterEmbed),
  { ssr: false, loading: () => <Skeleton className="h-72 rounded-panel" /> },
);

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const isMock = id.startsWith("mock-");

  const mockArticle = isMock ? getMockArticleById(id) : undefined;
  const realQuery = useArticle(isMock ? "" : id);
  const article = isMock ? mockArticle : realQuery.data;

  const categoryId = article ? getCategoryIdByLabel(article.category) : "all";
  const relatedQuery = useArticles(isMock ? {} : { category: categoryId });
  const related = isMock
    ? MOCK_ARTICLES.filter(
        (a) => a.id !== id && a.category === mockArticle?.category,
      ).slice(0, 4)
    : (relatedQuery.data ?? []).filter((a) => a.id !== id).slice(0, 4);

  if (!isMock && realQuery.isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 rounded-panel" />
        <Skeleton className="h-40 rounded-panel" />
      </div>
    );
  }

  if (!isMock && realQuery.isError) {
    return (
      <ErrorState
        title="Couldn't load this article"
        description="Failed to read the article from Firestore."
      />
    );
  }

  if (!article) {
    return (
      <GlassCard>
        <EmptyState
          title="Article not found"
          description="This article may have been removed or the link is incorrect."
          action={
            <Link
              href="/live"
              className="text-text-primary text-sm underline-offset-4 hover:underline"
            >
              Back to Live Intelligence
            </Link>
          }
        />
      </GlassCard>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/live"
        className="text-text-secondary hover:text-text-primary inline-flex w-fit items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to feed
      </Link>

      <ArticleHero article={article} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <GlassCard className="flex items-start gap-2">
            <Sparkles
              className="text-category-technology mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p className="text-text-secondary text-sm">{article.summary}</p>
          </GlassCard>

          <GlassCard className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <ListChecks
                className="text-text-primary size-4"
                aria-hidden="true"
              />
              <p className="text-text-primary text-sm font-semibold">
                Key takeaways
              </p>
            </div>
            <ul className="text-text-secondary flex flex-col gap-2 text-sm">
              {article.key_takeaways.map((k) => (
                <li key={k} className="flex gap-2">
                  <span aria-hidden="true">·</span>
                  {k}
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="flex flex-col gap-4">
            <EntityChips label="People" entities={article.entities.people} />
            <EntityChips
              label="Organizations"
              entities={article.entities.organizations}
            />
            <EntityChips
              label="Locations"
              entities={article.entities.locations}
            />
            <EntityChips label="Topics" entities={article.topics} />
          </GlassCard>

          <GlassCard>
            <ArticleClusterEmbed articleId={article.id} />
          </GlassCard>

          <GlassCard className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Link2 className="text-text-primary size-4" aria-hidden="true" />
              <p className="text-text-primary text-sm font-semibold">
                Original source
              </p>
            </div>
            <a
              href={article.url}
              className="text-text-primary text-sm underline-offset-4 hover:underline"
            >
              {article.sourceName} — {article.url}
            </a>
          </GlassCard>
        </div>

        <div className="flex flex-col gap-6">
          <ArticleMetadata article={article} />
          <RelatedStories articles={related} />
        </div>
      </div>
    </div>
  );
}
