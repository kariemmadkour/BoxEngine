"use client";

import { useRouter } from "next/navigation";
import { Bell, Boxes, Menu, Search, Sparkles, User } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/shared/search-input";
import { StatusChip } from "@/components/shared/status-chip";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MOCK_NOTIFICATIONS } from "@/lib/mock/notifications";
import { useSidebar } from "@/lib/hooks/use-sidebar";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic" },
  { value: "fr", label: "French" },
];
const COUNTRIES = [
  { value: "global", label: "Global" },
  { value: "eg", label: "Egypt" },
  { value: "us", label: "United States" },
  { value: "gb", label: "United Kingdom" },
];
const WORKSPACES = [
  { value: "default", label: "Default Workspace" },
  { value: "newsroom", label: "Newsroom Team" },
];

function IngestionPulse() {
  return (
    <div className="border-border bg-surface-solid text-text-secondary hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs xl:flex">
      <span className="relative flex size-2">
        <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-75" />
        <span className="bg-success relative inline-flex size-2 rounded-full" />
      </span>
      Live ingestion
    </div>
  );
}

function AiModelBadge() {
  return (
    <span className="border-border bg-surface-solid text-text-secondary hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium xl:inline-flex">
      <Sparkles
        className="text-category-technology size-3.5"
        aria-hidden="true"
      />
      claude-sonnet-5
    </span>
  );
}

function NotificationsMenu() {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Notifications"
        className="rounded-control border-border bg-surface-solid text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring relative inline-flex size-9 shrink-0 items-center justify-center border transition-colors focus-visible:ring-3 focus-visible:outline-none"
      >
        <Bell className="size-4" aria-hidden="true" />
        <span className="bg-danger absolute top-1.5 right-1.5 size-1.5 rounded-full" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <p className="text-text-primary mb-3 text-sm font-medium">
          Notifications
        </p>
        <div className="flex flex-col gap-3">
          {MOCK_NOTIFICATIONS.map((n) => (
            <div key={n.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-text-primary text-sm font-medium">
                  {n.title}
                </span>
                <StatusChip status={n.status} label={n.time} />
              </div>
              <p className="text-text-secondary text-xs">{n.description}</p>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ProfileMenu() {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Profile menu"
        className="rounded-control border-border bg-surface-solid text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring inline-flex size-9 shrink-0 items-center justify-center border transition-colors focus-visible:ring-3 focus-visible:outline-none"
      >
        <User className="size-4" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56">
        <div className="flex flex-col gap-0.5">
          <p className="text-text-primary text-sm font-medium">Analyst</p>
          <p className="text-text-secondary text-xs">
            analyst@boxintelligence.ai
          </p>
        </div>
        <div className="border-border mt-3 flex flex-col gap-0.5 border-t pt-3">
          <a
            href="/settings"
            className="text-text-primary hover:bg-surface-hover rounded-[8px] px-2 py-1.5 text-sm"
          >
            Settings
          </a>
          <button
            type="button"
            className="text-text-primary hover:bg-surface-hover rounded-[8px] px-2 py-1.5 text-left text-sm"
          >
            Sign out
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function TopNav() {
  const router = useRouter();
  const { setMobileOpen } = useSidebar();
  const [query, setQuery] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");

  function submitSearch(e: FormEvent, value: string) {
    e.preventDefault();
    if (!value.trim()) return;
    router.push(`/search?q=${encodeURIComponent(value.trim())}`);
  }

  return (
    <header className="glass-panel sticky top-0 z-30 flex h-16 items-center gap-3 rounded-none border-x-0 border-t-0 px-4">
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="rounded-control text-text-secondary hover:bg-surface-hover hover:text-text-primary inline-flex size-9 shrink-0 items-center justify-center lg:hidden"
      >
        <Menu className="size-4" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-2 lg:hidden">
        <Boxes className="text-text-primary size-5" aria-hidden="true" />
      </div>

      <form
        onSubmit={(e) => submitSearch(e, query)}
        className="hidden max-w-xs flex-1 md:block"
      >
        <SearchInput
          label="Global search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <form
        onSubmit={(e) => submitSearch(e, aiPrompt)}
        className="hidden max-w-xs flex-1 lg:block"
      >
        <SearchInput
          variant="ai"
          label="Ask AI"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
        />
      </form>

      <button
        type="button"
        onClick={() => router.push("/search")}
        aria-label="Search"
        className="rounded-control text-text-secondary hover:bg-surface-hover hover:text-text-primary inline-flex size-9 shrink-0 items-center justify-center md:hidden"
      >
        <Search className="size-4" aria-hidden="true" />
      </button>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-2 xl:flex">
          <Select options={LANGUAGES} defaultValue="en" className="w-28" />
          <Select options={COUNTRIES} defaultValue="global" className="w-36" />
          <Select
            options={WORKSPACES}
            defaultValue="default"
            className="w-40"
          />
        </div>

        <IngestionPulse />
        <AiModelBadge />
        <StatusChip
          status="success"
          label="Systems nominal"
          className="hidden xl:inline-flex"
        />

        <NotificationsMenu />
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}

export { TopNav };
