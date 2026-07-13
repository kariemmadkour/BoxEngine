import { resolveSearchResult } from "@/lib/mock/search";

/**
 * Mock stub — streams the composed result as NDJSON (one section per line)
 * so the client can render progressively, the way real Claude search
 * results will stream in Phase 4. No model call happens here yet.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const query = typeof body.query === "string" ? body.query : "";
  const result = resolveSearchResult(query);

  const sections: [string, unknown][] = [
    ["summary", { summary: result.summary, query: result.query }],
    ["entities", result.entities],
    ["timeline", result.timeline],
    ["cluster", result.cluster],
    ["sources", result.sources],
    ["chart", result.chart],
  ];

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const [type, data] of sections) {
        await new Promise((r) => setTimeout(r, 250));
        controller.enqueue(
          encoder.encode(JSON.stringify({ type, data }) + "\n"),
        );
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
    },
  });
}
