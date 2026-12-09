import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/**
 * Casa Crumb brand theme: warm cocoa accent on a cream, warm-neutral base,
 * with an editorial serif for headings.
 */
export const crumbTheme = defineTheme({
  name: "crumb",
  extends: neutralTheme,
  palette: themePalette({
    accent: "#8B4A26",
    neutral: "#A08C7A",
  }),
  typography: {
    heading: {
      family: "Fraunces",
      fallbacks: "Georgia, 'Times New Roman', serif",
    },
  },
  radius: { base: 6, multiplier: 1.4 },
  tokens: {
    "--color-text-primary": ["#2B1A10", "#FBF3EA"],
  },
});

export const colorModes = ["light"];
