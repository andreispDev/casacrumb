import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/**
 * Casa Crumb "Box & Seal" theme: cocoa on a warm off-white page, cream photo
 * grounds, caramel as an accent only (it fails text contrast at body sizes),
 * Young Serif headings with Figtree for everything else. Light only: the
 * cookies are photographed on light plates and read best on a light page.
 */
export const crumbTheme = defineTheme({
  name: "crumb",
  extends: neutralTheme,
  palette: themePalette({
    accent: "#493126",
    neutral: "#8A7A6B",
  }),
  typography: {
    heading: {
      family: "Young Serif",
      fallbacks: "Georgia, 'Times New Roman', serif",
    },
    body: {
      family: "Figtree",
      fallbacks: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    },
  },
  radius: { base: 4, multiplier: 1 },
  tokens: {
    "--color-accent": "#493126",
    "--color-text-accent": "#493126",
    "--color-icon-accent": "#493126",
    "--color-accent-muted": "#E9D9C5",
    "--color-background-body": "#F8F4ED",
    "--color-background-surface": "#FFFFFF",
    "--color-background-muted": "#E9D9C5",
    "--color-text-primary": "#33302C",
    "--color-text-secondary": "#5C5650",
    "--color-border": "#D8C6B0",
    // Photos 4px, inputs and panels 8px, buttons pill (below).
    "--radius-inner": "4px",
    "--radius-element": "8px",
    "--radius-container": "8px",
    "--radius-page": "12px",
  },
  localTokens: {
    "--color-brand-cocoa": "#493126",
    "--color-brand-caramel": "#B96C43",
    "--color-brand-caramel-deep": "#9A5530",
    "--color-brand-cream": "#E9D9C5",
  },
  components: {
    button: {
      base: { borderRadius: "9999px" },
      // For cocoa bands: a cream button with cocoa text (8.7:1).
      "variant:inverse": {
        backgroundColor: "#E9D9C5",
        color: "#493126",
      },
    },
  },
});

export const colorModes = ["light"];
