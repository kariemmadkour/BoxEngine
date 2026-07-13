import type { CategoryId } from "@/config/categories";

/**
 * WCAG contrast ratios for each category token against --bg and
 * --surface-glass, computed per mode (see the contrast-tuning script used
 * to derive the token values in globals.css). All pass the 4.5:1 AA
 * threshold in both modes — this is the data behind the /design-system
 * contrast-check table.
 */
export const CATEGORY_CONTRAST: Record<
  CategoryId,
  { light: { bg: number; glass: number }; dark: { bg: number; glass: number } }
> = {
  world: { light: { bg: 4.53, glass: 4.71 }, dark: { bg: 5.25, glass: 4.62 } },
  politics: {
    light: { bg: 4.57, glass: 4.75 },
    dark: { bg: 5.25, glass: 4.61 },
  },
  business: {
    light: { bg: 4.61, glass: 4.8 },
    dark: { bg: 7.61, glass: 6.69 },
  },
  technology: {
    light: { bg: 4.7, glass: 4.89 },
    dark: { bg: 7.96, glass: 6.99 },
  },
  markets: {
    light: { bg: 4.66, glass: 4.85 },
    dark: { bg: 10.07, glass: 8.85 },
  },
  sports: {
    light: { bg: 4.55, glass: 4.73 },
    dark: { bg: 6.89, glass: 6.06 },
  },
  science: {
    light: { bg: 4.77, glass: 4.96 },
    dark: { bg: 7.76, glass: 6.82 },
  },
  health: { light: { bg: 4.5, glass: 4.68 }, dark: { bg: 5.26, glass: 4.62 } },
  entertainment: {
    light: { bg: 4.66, glass: 4.85 },
    dark: { bg: 5.48, glass: 4.81 },
  },
  other: { light: { bg: 4.64, glass: 4.83 }, dark: { bg: 5.21, glass: 4.58 } },
};

export const CONTRAST_THRESHOLD = 4.5;
