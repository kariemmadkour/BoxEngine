import { ALL_SOURCES } from "@/config/sources";

export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic" },
  { value: "fr", label: "French" },
  { value: "es", label: "Spanish" },
  { value: "de", label: "German" },
  { value: "zh", label: "Chinese" },
];

export const SOURCE_OPTIONS = ALL_SOURCES.map((s) => ({
  value: s.id,
  label: s.name,
}));

export const TOPIC_OPTIONS = [
  "artificial intelligence",
  "climate",
  "elections",
  "oil prices",
  "World Cup",
  "vaccination",
  "semiconductors",
  "monetary policy",
  "space exploration",
  "cybersecurity",
];

export const CLUSTER_OPTIONS = [
  "Hormuz shipping disruption & oil markets",
  "World Cup semi-final buildup",
  "EU AI regulation & investment",
  "Egypt water security investment",
  "Volkswagen restructuring",
];
