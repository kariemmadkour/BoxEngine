/** Plain "ar" defaults to Western digits in ICU (only region-qualified locales
 * like "ar-SA" default to Arabic-Indic) -- force it via the Unicode numbering
 * system extension so it doesn't depend on which Arabic region tag next-intl
 * happens to use. */
function toNumeralLocale(locale: string): string {
  return locale.startsWith("ar") ? `${locale}-u-nu-arab` : locale;
}

/** Locale-aware number formatting — renders Arabic-Indic digits (١٢٣) when
 * locale is "ar", Western digits otherwise. Use everywhere a number is
 * displayed in the UI instead of raw `.toLocaleString()` (which defaults to
 * the environment locale, not the app's active locale). */
export function formatNumber(value: number, locale: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(toNumeralLocale(locale), options).format(value);
}

export { toNumeralLocale };
