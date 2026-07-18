"use client";

import { useRouter } from "next/navigation";
import { Bell, Boxes, Menu, Search, Sparkles, User } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition, type FormEvent } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/shared/search-input";
import { StatusChip } from "@/components/shared/status-chip";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { setLocale } from "@/lib/actions/locale";
import { LOCALES, type Locale } from "@/i18n/locales";
import { MOCK_NOTIFICATIONS } from "@/lib/mock/notifications";
import { useSidebar } from "@/lib/hooks/use-sidebar";

const LANGUAGE_LABELS: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
};
const LANGUAGES = LOCALES.map((value) => ({
  value,
  label: LANGUAGE_LABELS[value],
}));

function IngestionPulse() {
  const t = useTranslations("topbar");
  return (
    <div className="border-border bg-surface-solid text-text-secondary hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs 2xl:flex">
      <span className="relative flex size-2">
        <span className="bg-success absolute inline-flex size-full animate-ping rounded-full opacity-75" />
        <span className="bg-success relative inline-flex size-2 rounded-full" />
      </span>
      {t("liveIngestion")}
    </div>
  );
}

function AiModelBadge() {
  return (
    <span className="border-border bg-surface-solid text-text-secondary hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium 2xl:inline-flex">
      <Sparkles
        className="text-category-technology size-3.5"
        aria-hidden="true"
      />
      claude-sonnet-5
    </span>
  );
}

function NotificationsMenu() {
  const t = useTranslations("topbar");
  return (
    <Popover>
      <PopoverTrigger
        aria-label={t("notifications")}
        className="rounded-control border-border bg-surface-solid text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring relative inline-flex size-9 shrink-0 items-center justify-center border transition-colors focus-visible:ring-3 focus-visible:outline-none"
      >
        <Bell className="size-4" aria-hidden="true" />
        <span className="bg-danger absolute top-1.5 right-1.5 size-1.5 rounded-full" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <p className="text-text-primary mb-3 text-sm font-medium">
          {t("notifications")}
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
  const t = useTranslations("topbar");
  return (
    <Popover>
      <PopoverTrigger
        aria-label={t("profileMenu")}
        className="rounded-control border-border bg-surface-solid text-text-secondary hover:bg-surface-hover hover:text-text-primary focus-visible:ring-ring inline-flex size-9 shrink-0 items-center justify-center border transition-colors focus-visible:ring-3 focus-visible:outline-none"
      >
        <User className="size-4" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56">
        <div className="flex flex-col gap-0.5">
          <p className="text-text-primary text-sm font-medium">{t("analystRole")}</p>
          <p className="text-text-secondary text-xs">
            analyst@boxintelligence.ai
          </p>
        </div>
        <div className="border-border mt-3 flex flex-col gap-0.5 border-t pt-3">
          <a
            href="/settings"
            className="text-text-primary hover:bg-surface-hover rounded-[8px] px-2 py-1.5 text-sm"
          >
            {t("settings")}
          </a>
          <button
            type="button"
            className="text-text-primary hover:bg-surface-hover rounded-[8px] px-2 py-1.5 text-left text-sm"
          >
            {t("signOut")}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function LanguageSelect() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [, startTransition] = useTransition();

  function onValueChange(value: string) {
    startTransition(async () => {
      await setLocale(value as Locale);
      router.refresh();
    });
  }

  return (
    <Select
      options={LANGUAGES}
      value={locale}
      onValueChange={onValueChange}
      className="w-28"
    />
  );
}

function TopNav() {
  const router = useRouter();
  const t = useTranslations("topbar");
  const { setMobileOpen } = useSidebar();
  const [query, setQuery] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");

  const COUNTRIES = [
    { value: "global", label: t("countryOptions.global") },
    { value: "eg", label: t("countryOptions.eg") },
    { value: "us", label: t("countryOptions.us") },
    { value: "gb", label: t("countryOptions.gb") },
  ];
  const WORKSPACES = [
    { value: "default", label: t("workspaceOptions.default") },
    { value: "newsroom", label: t("workspaceOptions.newsroom") },
  ];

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
        aria-label={t("openNavigation")}
        className="rounded-control text-text-secondary hover:bg-surface-hover hover:text-text-primary inline-flex size-9 shrink-0 items-center justify-center lg:hidden"
      >
        <Menu className="size-4" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-2 lg:hidden">
        <Boxes className="text-text-primary size-5" aria-hidden="true" />
      </div>

      <form
        onSubmit={(e) => submitSearch(e, query)}
        className="hidden min-w-40 max-w-xs flex-1 md:block"
      >
        <SearchInput
          label={t("globalSearchLabel")}
          placeholder={t("globalSearchPlaceholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <form
        onSubmit={(e) => submitSearch(e, aiPrompt)}
        className="hidden min-w-40 max-w-xs flex-1 lg:block"
      >
        <SearchInput
          variant="ai"
          label={t("askAiLabel")}
          placeholder={t("askAiPlaceholder")}
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
        />
      </form>

      <button
        type="button"
        onClick={() => router.push("/search")}
        aria-label={t("globalSearchLabel")}
        className="rounded-control text-text-secondary hover:bg-surface-hover hover:text-text-primary inline-flex size-9 shrink-0 items-center justify-center md:hidden"
      >
        <Search className="size-4" aria-hidden="true" />
      </button>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden items-center gap-2 xl:flex">
          <LanguageSelect />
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
          label={t("systemsNominal")}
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
