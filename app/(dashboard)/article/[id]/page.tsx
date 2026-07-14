import { ArrowLeft, ListChecks, Link2, Sparkles } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleClusterEmbed } from "@/components/article/article-cluster-embed";
import { ArticleHero } from "@/components/article/article-hero";
import { ArticleMetadata } from "@/components/article/article-metadata";
import { EntityChips } from "@/components/article/entity-chips";
import { RelatedStories } from "@/components/article/related-stories";
import { GlassCard } from "@/components/shared/glass-card";
import { getMockArticleById, MOCK_ARTICLES } from "@/lib/mock/articles";

interface ArticlePageProps {
  params: Promise<{ id: string }>;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { id } = await params;
  const article = getMockArticleById(id);
  if (!article) notFound();

  const related = MOCK_ARTICLES.filter(
    (a) => a.id !== article.id && a.category === article.category,
  ).slice(0, 4);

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
