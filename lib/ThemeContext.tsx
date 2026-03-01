"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Theme, THEMES, DEFAULT_THEME } from "./themes";

interface ThemeContextType {
  theme: Theme;
  themeId: string;
  setThemeId: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: THEMES[DEFAULT_THEME],
  themeId: DEFAULT_THEME,
  setThemeId: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState(DEFAULT_THEME);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("golf_theme");
      if (saved && THEMES[saved]) setThemeIdState(saved);
    } catch {}
  }, []);

  const setThemeId = (id: string) => {
    setThemeIdState(id);
    try { localStorage.setItem("golf_theme", id); } catch {}
  };

  return (
    <ThemeContext.Provider value={{ theme: THEMES[themeId], themeId, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
