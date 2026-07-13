import Link from "next/link";

import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <ThemeToggle className="absolute top-6 right-6" />
      <span className="font-mono text-xs tracking-[0.3em] text-text-secondary uppercase">
        Box Intelligence
      </span>
      <h1 className="text-2xl font-semibold text-text-primary">
        Foundation booted — Glass &amp; Light
      </h1>
      <Link
        href="/design-system"
        className="text-sm font-medium text-text-primary underline underline-offset-4 hover:no-underline"
      >
        View the design system →
      </Link>
    </main>
  );
}
