import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

const THEMES = {
  DARK: "dark",
  LIGHT: "light",
  OCEAN: "ocean"
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("wm_theme");
    if (savedTheme && Object.values(THEMES).includes(savedTheme)) {
      return savedTheme;
    }
    // Check system preference
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return THEMES.LIGHT;
    }
    return THEMES.LIGHT;
  });

  useEffect(() => {
    localStorage.setItem("wm_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
    document.body.className = `theme-${theme}`;
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      switch (prevTheme) {
        case THEMES.DARK:
          return THEMES.LIGHT;
        case THEMES.LIGHT:
          return THEMES.OCEAN;
        case THEMES.OCEAN:
          return THEMES.DARK;
        default:
          return THEMES.DARK;
      }
    });
  };

  const setThemeDirect = (newTheme) => {
    if (Object.values(THEMES).includes(newTheme)) {
      setTheme(newTheme);
    }
  };

  const value = {
    theme,
    setTheme: setThemeDirect,
    toggleTheme,
    themes: THEMES,
    isDark: theme === THEMES.DARK,
    isLight: theme === THEMES.LIGHT,
    isOcean: theme === THEMES.OCEAN
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
