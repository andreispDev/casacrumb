import "./index.css"; // first: declares the cascade-layer order
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "./astryx-themes";
import { ColorModeProvider } from "./lib/colorMode";
import { RouterLink } from "./components/RouterLink";
import { LinkProvider } from "@astryxdesign/core/Link";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ColorModeProvider>
      {(mode) => (
        <Theme theme={themes[defaultThemeSlug]} mode={mode}>
          <BrowserRouter>
            <LinkProvider component={RouterLink}>
              <App />
            </LinkProvider>
          </BrowserRouter>
        </Theme>
      )}
    </ColorModeProvider>
  </StrictMode>,
);
