/** ISO 3166-1 alpha-2 → flag emoji. Non-ISO values (e.g. "Global") fall back to a globe. */
export function countryFlagEmoji(countryCode: string): string {
  if (!/^[A-Za-z]{2}$/.test(countryCode)) return "🌐";
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((c) => 127397 + c.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
