import { cn } from "@/lib/utils";

interface GlassCardProps extends React.ComponentProps<"div"> {
  /** Adds a hover lift + reflection sweep, for clickable/interactive cards. */
  interactive?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
} as const;

/**
 * The one glass implementation for the whole app. Every card, panel,
 * dialog and popover surface is built on this — never re-declare
 * backdrop-filter/border/shadow ad hoc elsewhere.
 */
function GlassCard({
  className,
  interactive = false,
  padding = "md",
  ...props
}: GlassCardProps) {
  return (
    <div
      data-slot="glass-card"
      className={cn(
        "glass-panel rounded-panel",
        paddingMap[padding],
        interactive &&
          "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5",
        className,
      )}
      {...props}
    />
  );
}

export { GlassCard };
