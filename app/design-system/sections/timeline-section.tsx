import { Timeline, type TimelineItem } from "@/components/shared/timeline";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

const ITEMS: TimelineItem[] = [
  {
    id: "1",
    time: "09:41",
    title: "Cluster formed",
    description: "6 sources corroborate the initial report.",
    category: "world",
  },
  {
    id: "2",
    time: "10:03",
    title: "Markets reaction",
    description: "Futures move on the news.",
    category: "markets",
  },
  {
    id: "3",
    time: "11:20",
    title: "Official statement",
    description: "Government confirms the report.",
    category: "politics",
  },
];

function TimelineSection() {
  return (
    <Section title="Timeline">
      <ModePreview mode="light">
        <Timeline items={ITEMS} />
      </ModePreview>
      <ModePreview mode="dark">
        <Timeline items={ITEMS} />
      </ModePreview>
    </Section>
  );
}

export { TimelineSection };
