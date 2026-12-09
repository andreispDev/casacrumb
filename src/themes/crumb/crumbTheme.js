import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";

/**
 * Casa Crumb brand theme, after the Astryx site: a deep burgundy accent on
 * cool near-black (dark) or soft paper white (light), Outfit headings,
 * Figtree body, pill buttons and generously rounded cards.
 */
export const crumbTheme = defineTheme({
  name: "crumb",
  extends: neutralTheme,
  palette: themePalette({
    accent: "#8A1538",
    neutral: "#7D7A82",
  }),
  typography: {
    heading: {
      family: "Outfit",
      fallbacks: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    },
    body: {
      family: "Figtree",
      fallbacks: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    },
  },
  radius: { base: 8, multiplier: 1.6 },
  tokens: {
    // Burgundy in light; a lifted wine-rose in dark so fills and accent text
    // keep their contrast on near-black.
    "--color-accent": ["#8A1538", "#B8325A"],
    "--color-text-accent": ["#8A1538", "#D9607F"],
    "--color-icon-accent": ["#8A1538", "#D9607F"],
    "--color-background-body": ["#FAF8F7", "#111012"],
    "--color-background-surface": ["#FFFFFF", "#1B1A1D"],
    "--color-background-muted": ["#F2EEEC", "#232126"],
  },
  components: {
    button: {
      base: { borderRadius: "9999px" },
    },
  },
});

export const colorModes = ["light", "dark"];
