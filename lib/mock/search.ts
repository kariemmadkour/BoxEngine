import type { TimelineItem } from "@/components/shared/timeline";

export interface ChartPoint {
  label: string;
  value: number;
}

export interface SearchResult {
  query: string;
  summary: string;
  timeline: TimelineItem[];
  sources: { name: string; url: string; count: number }[];
  cluster: { title: string; articleCount: number; articleTitles: string[] };
  chart: { title: string; points: ChartPoint[] };
  entities: { people: string[]; organizations: string[]; locations: string[] };
}

const EXAMPLES: Record<string, SearchResult> = {
  "what happened in egypt today?": {
    query: "What happened in Egypt today?",
    summary:
      "Egypt's government announced a major Red Sea desalination investment today, part of a broader push to secure water supply amid ongoing Nile flow disputes. Coverage was largely positive, with regional outlets emphasizing the Gulf-backed financing structure.",
    timeline: [
      {
        id: "t1",
        time: "06:12",
        title: "Egypt unveils $3.2B Red Sea desalination plan",
        description:
          "Five new plants planned along the coast, targeting 2030 completion.",
        category: "world",
      },
      {
        id: "t2",
        time: "09:45",
        title: "Cairo markets react positively to infrastructure announcement",
        description: "EGX30 index up 1.2% in morning trading.",
        category: "markets",
      },
      {
        id: "t3",
        time: "14:20",
        title: "World Bank confirms co-financing role",
        description:
          "Statement clarifies loan terms and disbursement schedule.",
        category: "business",
      },
    ],
    sources: [
      {
        name: "Al Ahram English",
        url: "https://example.com/egypt-desalination",
        count: 4,
      },
      { name: "Reuters", url: "https://example.com/reuters-egypt", count: 2 },
      {
        name: "Middle East Eye",
        url: "https://example.com/mee-egypt",
        count: 1,
      },
    ],
    cluster: {
      title: "Egypt water security investment",
      articleCount: 7,
      articleTitles: [
        "Egypt unveils $3.2B Red Sea desalination plan to secure water supply",
        "World Bank confirms co-financing for Egyptian water infrastructure",
        "Analysts weigh Nile dispute implications of new desalination push",
      ],
    },
    chart: {
      title: "Coverage volume, last 24h",
      points: [
        { label: "06:00", value: 2 },
        { label: "09:00", value: 5 },
        { label: "12:00", value: 6 },
        { label: "15:00", value: 4 },
        { label: "18:00", value: 3 },
      ],
    },
    entities: {
      people: ["Mostafa Madbouly"],
      organizations: ["World Bank", "Egyptian Ministry of Water Resources"],
      locations: ["Egypt", "Red Sea", "Cairo"],
    },
  },
  "show me football trends": {
    query: "Show me football trends",
    summary:
      "World Cup semi-final storylines dominate football coverage this week, led by England's dramatic penalty-shootout win. Sentiment is strongly positive, with trend scores among the highest across all categories tracked today.",
    timeline: [
      {
        id: "t1",
        time: "09:40",
        title: "England reach World Cup semi-final after penalty shootout",
        description: "5-4 on penalties after 120 scoreless minutes.",
        category: "sports",
      },
      {
        id: "t2",
        time: "11:15",
        title: "Ticket demand for semi-final spikes 300%",
        category: "sports",
      },
      {
        id: "t3",
        time: "13:50",
        title: "Pundits debate England's best XI for semi-final",
        category: "sports",
      },
    ],
    sources: [
      {
        name: "BBC Sport",
        url: "https://example.com/england-semifinal",
        count: 9,
      },
      { name: "ESPN", url: "https://example.com/espn-football", count: 5 },
    ],
    cluster: {
      title: "World Cup semi-final buildup",
      articleCount: 14,
      articleTitles: [
        "England reach World Cup semi-final after dramatic penalty shootout",
        "Most clinical? Least creative? Comparing the last four teams",
        "BBC experts pick their England semi-final starters",
      ],
    },
    chart: {
      title: "Trend score, last 7 days",
      points: [
        { label: "Mon", value: 41 },
        { label: "Tue", value: 48 },
        { label: "Wed", value: 55 },
        { label: "Thu", value: 62 },
        { label: "Fri", value: 71 },
        { label: "Sat", value: 79 },
        { label: "Sun", value: 88 },
      ],
    },
    entities: {
      people: ["Harry Kane"],
      organizations: ["England national football team", "FIFA"],
      locations: ["England"],
    },
  },
  "top ai news in europe": {
    query: "Top AI news in Europe",
    summary:
      "European AI coverage this week centers on the EU AI Act's enforcement rollout and continued frontier-lab investment activity, with regulatory stories carrying notably higher importance scores than product announcements.",
    timeline: [
      {
        id: "t1",
        time: "08:00",
        title: "EU AI Act enforcement guidance published for high-risk systems",
        category: "technology",
      },
      {
        id: "t2",
        time: "12:30",
        title:
          "German startup raises €80M for enterprise AI compliance tooling",
        category: "technology",
      },
      {
        id: "t3",
        time: "17:00",
        title: "France announces sovereign AI compute initiative",
        category: "technology",
      },
    ],
    sources: [
      { name: "DW", url: "https://example.com/dw-ai-europe", count: 3 },
      { name: "France24", url: "https://example.com/france24-ai", count: 2 },
      { name: "The Verge", url: "https://example.com/nvidia-chip", count: 2 },
    ],
    cluster: {
      title: "EU AI regulation & investment",
      articleCount: 9,
      articleTitles: [
        "EU AI Act enforcement guidance published for high-risk systems",
        "France announces sovereign AI compute initiative",
        "German startup raises €80M for enterprise AI compliance tooling",
      ],
    },
    chart: {
      title: "Articles by country",
      points: [
        { label: "DE", value: 7 },
        { label: "FR", value: 6 },
        { label: "GB", value: 4 },
        { label: "NL", value: 2 },
      ],
    },
    entities: {
      people: [],
      organizations: ["European Commission", "Nvidia"],
      locations: ["Germany", "France", "European Union"],
    },
  },
  "most discussed company": {
    query: "Most discussed company",
    summary:
      "Anthropic leads company mentions today following reports of a funding round nearing a $350B valuation, followed by Volkswagen amid its restructuring announcement and Nvidia on new AI chip coverage.",
    timeline: [
      {
        id: "t1",
        time: "04:05",
        title: "Anthropic reportedly nearing $350B valuation",
        category: "technology",
      },
      {
        id: "t2",
        time: "13:10",
        title: "Volkswagen confirms 100,000 job cuts in restructuring plan",
        category: "business",
      },
      {
        id: "t3",
        time: "22:15",
        title: "Nvidia unveils next-gen AI chip",
        category: "technology",
      },
    ],
    sources: [
      {
        name: "TechCrunch",
        url: "https://example.com/anthropic-valuation",
        count: 6,
      },
      { name: "BBC News", url: "https://example.com/vw-job-cuts", count: 4 },
      { name: "The Verge", url: "https://example.com/nvidia-chip", count: 3 },
    ],
    cluster: {
      title: "Company mentions, last 24h",
      articleCount: 22,
      articleTitles: [
        "Anthropic reportedly nearing $350B valuation in new funding round",
        "Volkswagen confirms 100,000 job cuts in European restructuring plan",
        "Nvidia unveils next-gen AI chip promising 4x inference throughput",
      ],
    },
    chart: {
      title: "Mentions by company",
      points: [
        { label: "Anthropic", value: 18 },
        { label: "Volkswagen", value: 12 },
        { label: "Nvidia", value: 9 },
        { label: "OpenAI", value: 7 },
      ],
    },
    entities: {
      people: ["Jensen Huang"],
      organizations: ["Anthropic", "Volkswagen", "Nvidia"],
      locations: ["United States", "Germany"],
    },
  },
  "oil prices": {
    query: "Oil prices",
    summary:
      "Brent crude climbed 3% on renewed Strait of Hormuz shipping concerns, marking the sharpest single-day move in oil markets this month. Sentiment across coverage skews negative given downstream inflation risk.",
    timeline: [
      {
        id: "t1",
        time: "07:50",
        title: "Oil prices climb 3% on Hormuz shipping disruption fears",
        category: "markets",
      },
      {
        id: "t2",
        time: "10:30",
        title: "Tanker insurers reportedly raise premiums for Gulf transit",
        category: "markets",
      },
      {
        id: "t3",
        time: "15:45",
        title: "Analysts model downside scenarios for prolonged disruption",
        category: "markets",
      },
    ],
    sources: [
      { name: "CNBC", url: "https://example.com/oil-prices-hormuz", count: 5 },
      {
        name: "Reuters",
        url: "https://example.com/reuters-oil-desk",
        count: 4,
      },
    ],
    cluster: {
      title: "Hormuz shipping disruption & oil markets",
      articleCount: 11,
      articleTitles: [
        "Oil prices climb 3% on Hormuz shipping disruption fears",
        "Tanker insurers reportedly raise premiums for Gulf transit",
        "OPEC+ signals possible output increase amid price spike",
      ],
    },
    chart: {
      title: "Brent crude, last 7 days ($/barrel)",
      points: [
        { label: "Mon", value: 84 },
        { label: "Tue", value: 85 },
        { label: "Wed", value: 86 },
        { label: "Thu", value: 87 },
        { label: "Fri", value: 88 },
        { label: "Sat", value: 89 },
        { label: "Sun", value: 91 },
      ],
    },
    entities: {
      people: [],
      organizations: ["OPEC"],
      locations: ["Strait of Hormuz", "Iran"],
    },
  },
};

export const EXAMPLE_QUERIES = [
  "What happened in Egypt today?",
  "Show me football trends",
  "Top AI news in Europe",
  "Most discussed company",
  "Oil prices",
];

function fallbackResult(query: string): SearchResult {
  return {
    query,
    summary: `No live index is connected yet (mock data layer, Phase 4 wires real search) — here's a representative composed result for "${query}".`,
    timeline: [
      {
        id: "fallback-1",
        time: "—",
        title: "Representative headline related to your query",
        description:
          "Real semantic search over ingested articles lands in Phase 4.",
        category: "other",
      },
    ],
    sources: [{ name: "Box Intelligence Engine", url: "#", count: 1 }],
    cluster: {
      title: "Sample cluster",
      articleCount: 1,
      articleTitles: [query],
    },
    chart: {
      title: "Sample coverage volume",
      points: [
        { label: "A", value: 3 },
        { label: "B", value: 5 },
        { label: "C", value: 4 },
      ],
    },
    entities: { people: [], organizations: [], locations: [] },
  };
}

export function resolveSearchResult(query: string): SearchResult {
  const key = query.trim().toLowerCase();
  return EXAMPLES[key] ?? fallbackResult(query);
}
