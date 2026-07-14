export function relativeTime(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const diffMin = Math.round(diffMs / 60_000);
  const diffDay = Math.round(diffMin / 60 / 24);
  // Sources that have never synced fall back to the Unix epoch — call that
  // out plainly instead of printing a nonsensical multi-decade figure.
  if (diffDay > 3650) return "Never";
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${diffDay}d ago`;
}
