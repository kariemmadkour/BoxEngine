import { Combobox } from "@/components/ui/combobox";
import { Select } from "@/components/ui/select";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/components/ui/tabs";
import { SearchInput } from "@/components/shared/search-input";
import { CATEGORIES } from "@/config/categories";
import { Section, ModePreview } from "@/app/design-system/mode-preview";

const categoryOptions = CATEGORIES.map((c) => ({
  value: c.id,
  label: c.label,
}));

function InputsColumn() {
  return (
    <div className="flex flex-col gap-4">
      <SearchInput variant="default" />
      <SearchInput variant="ai" />
      <Select options={categoryOptions} defaultValue="world" />
      <Combobox options={categoryOptions} placeholder="Filter by category…" />
      <Tabs defaultValue="clusters">
        <TabsList>
          <TabsIndicator />
          <TabsTab value="clusters">Clusters</TabsTab>
          <TabsTab value="sources">Sources</TabsTab>
          <TabsTab value="alerts">Alerts</TabsTab>
        </TabsList>
        <TabsPanel value="clusters" className="text-sm text-text-secondary">
          1,284 active clusters.
        </TabsPanel>
        <TabsPanel value="sources" className="text-sm text-text-secondary">
          6,412 connected sources.
        </TabsPanel>
        <TabsPanel value="alerts" className="text-sm text-text-secondary">
          37 alerts today.
        </TabsPanel>
      </Tabs>
    </div>
  );
}

function InputsSection() {
  return (
    <Section
      title="Search, Select, Combobox, Tabs"
      description="The AI-prompt search variant gets a soft focus glow instead of the plain focus ring."
    >
      <ModePreview mode="light">
        <InputsColumn />
      </ModePreview>
      <ModePreview mode="dark">
        <InputsColumn />
      </ModePreview>
    </Section>
  );
}

export { InputsSection };
