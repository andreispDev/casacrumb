import { createContext, useContext, useEffect, useState } from "react";

const KEY = "casacrumb:mode";
const ColorModeContext = createContext({ mode: "dark", toggle: () => {} });

function initialMode() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage blocked */
  }
  return "dark";
}

/** Dark by default (like the Astryx site); remembers the visitor's choice. */
export function ColorModeProvider({ children }) {
  const [mode, setMode] = useState(initialMode);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, mode);
    } catch {
      /* ignore */
    }
    document.documentElement.style.colorScheme = mode;
  }, [mode]);
  const toggle = () => setMode((m) => (m === "dark" ? "light" : "dark"));
  return (
    <ColorModeContext.Provider value={{ mode, toggle }}>
      {children(mode)}
    </ColorModeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useColorMode = () => useContext(ColorModeContext);
