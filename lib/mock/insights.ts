export interface AiInsight {
  articleId: string;
  whyThisMatters: string;
  emergingTrend: string;
  potentialImpact: string;
  relatedEvents: { id: string; title: string; date: string }[];
  historicalComparison: string;
  prediction: { statement: string; confidence: number };
  sourcesUsed: { name: string; url: string }[];
}

export const MOCK_INSIGHTS: Record<string, AiInsight> = {
  "mock-9": {
    articleId: "mock-9",
    whyThisMatters:
      "A sustained Hormuz disruption would affect roughly a fifth of global oil flow, with downstream effects on shipping insurance, fuel prices, and inflation forecasts across import-dependent economies.",
    emergingTrend:
      "Energy-security risk premiums have been climbing steadily over the past three weeks as regional tensions escalate, a pattern last seen ahead of the 2019 tanker incidents.",
    potentialImpact:
      "Consumer fuel prices could rise 8-15% within a month if disruption persists; airlines and shipping operators are most exposed to near-term margin pressure.",
    relatedEvents: [
      {
        id: "rel-1",
        title: "OPEC+ signals possible output increase",
        date: "2026-07-10",
      },
      {
        id: "rel-2",
        title: "US Navy increases Gulf patrol presence",
        date: "2026-07-12",
      },
    ],
    historicalComparison:
      "Similar to the June 2019 Gulf of Oman tanker incidents, which produced a comparable 3-4% single-day crude price spike followed by a two-week elevated-volatility period.",
    prediction: {
      statement:
        "Brent crude likely trades in a $88-96 range over the next two weeks absent a confirmed blockade.",
      confidence: 0.68,
    },
    sourcesUsed: [
      { name: "CNBC", url: "https://example.com/oil-prices-hormuz" },
      { name: "Reuters", url: "https://example.com/reuters-oil-desk" },
    ],
  },
  "mock-3": {
    articleId: "mock-3",
    whyThisMatters:
      "A valuation near $350B would make Anthropic one of the most highly capitalized private AI labs, intensifying pressure on rivals to secure comparable compute and talent commitments.",
    emergingTrend:
      "Frontier-model funding rounds have compressed in frequency but grown in size over the past two quarters, concentrating capital among a small number of labs.",
    potentialImpact:
      "Higher valuations typically precede accelerated enterprise pricing pressure and faster model release cadence as labs race to justify capital deployed.",
    relatedEvents: [
      {
        id: "rel-3",
        title: "Anthropic announces Claude Sonnet 5 general availability",
        date: "2026-06-18",
      },
      {
        id: "rel-4",
        title: "Major cloud provider expands compute partnership",
        date: "2026-07-02",
      },
    ],
    historicalComparison:
      "Echoes the funding trajectory of leading labs in 2024-2025, where valuation roughly doubled within a single funding cycle amid enterprise adoption growth.",
    prediction: {
      statement:
        "Expect at least one additional frontier lab to announce a comparable raise within the next two quarters.",
      confidence: 0.55,
    },
    sourcesUsed: [
      { name: "TechCrunch", url: "https://example.com/anthropic-valuation" },
    ],
  },
};

export const DEFAULT_INSIGHT: AiInsight = MOCK_INSIGHTS["mock-9"];
