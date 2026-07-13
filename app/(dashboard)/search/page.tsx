"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

import { SearchResults } from "@/components/search/search-results";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import { EXAMPLE_QUERIES } from "@/lib/mock/search";

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [input, setInput] = useState(query);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    router.push(`/search?q=${encodeURIComponent(input.trim())}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-text-primary text-xl font-semibold">AI Search</h1>
        <p className="text-text-secondary text-sm">
          Ask a question in natural language about today&apos;s coverage.
        </p>
      </div>

      <form onSubmit={submit} className="max-w-xl">
        <SearchInput
          variant="ai"
          label="Ask AI"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          autoFocus
        />
      </form>

      {!query && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => router.push(`/search?q=${encodeURIComponent(q)}`)}
              className="border-border bg-surface-solid text-text-primary hover:bg-surface-hover rounded-full border px-3 py-1.5 text-sm transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {query ? (
        <SearchResults key={query} query={query} />
      ) : (
        <EmptyState
          title="Ask Box Intelligence anything"
          description="Try one of the example queries above, or type your own."
        />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageContent />
    </Suspense>
  );
}
