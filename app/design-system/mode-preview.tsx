import type { ReactNode } from "react";

/**
 * Forces a subtree into light or dark regardless of the page's own
 * active theme, via the .light/.dark override classes in globals.css —
 * this is what lets /design-system show both modes side by side.
 */
function ModePreview({
  mode,
  children,
}: {
  mode: "light" | "dark";
  children: ReactNode;
}) {
  return (
    <div
      className={`${mode} flex-1 rounded-panel border border-border bg-bg p-6 text-text-primary`}
    >
      <p className="mb-4 text-xs font-medium tracking-wide text-text-secondary uppercase">
        {mode} mode
      </p>
      {children}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
        {description && (
          <p className="text-sm text-text-secondary">{description}</p>
        )}
      </div>
      <div className="flex flex-col gap-4 lg:flex-row">{children}</div>
    </section>
  );
}

export { ModePreview, Section };
