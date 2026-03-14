"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

type Theme = "light" | "dark" | "system";
type AccentColor = "indigo" | "blue" | "green" | "purple" | "rose" | "amber";

interface ThemeContextType {
  theme: Theme;
  accentColor: AccentColor;
  setTheme: (theme: Theme) => void;
  setAccentColor: (color: AccentColor) => void;
  isDark: boolean;
  isReady: boolean;
}

// 默认上下文值
const defaultContext: ThemeContextType = {
  theme: "light",
  accentColor: "indigo",
  setTheme: () => {},
  setAccentColor: () => {},
  isDark: false,
  isReady: false,
};

const ThemeContext = createContext<ThemeContextType>(defaultContext);

const STORAGE_KEY = "zhige_theme";
const COLOR_KEY = "zhige_accent_color";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  const [accentColor, setAccentColorState] = useState<AccentColor>("indigo");
  const [isDark, setIsDark] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // 初始化时从 localStorage 读取
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem(STORAGE_KEY) as Theme | null;
      const storedColor = localStorage.getItem(COLOR_KEY) as AccentColor | null;

      if (storedTheme) {
        setThemeState(storedTheme);
      }
      if (storedColor) {
        setAccentColorState(storedColor);
      }
    } catch (e) {
      console.error("Failed to load theme from localStorage:", e);
    }
    setIsReady(true);
  }, []);

  // 监听系统主题变化
  useEffect(() => {
    if (!isReady) return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = () => {
      if (theme === "system") {
        const newIsDark = mediaQuery.matches;
        setIsDark(newIsDark);
        updateDocumentClass(newIsDark);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme, isReady]);

  // 应用主题
  useEffect(() => {
    if (!isReady) return;

    let newIsDark = false;

    if (theme === "dark") {
      newIsDark = true;
    } else if (theme === "system") {
      newIsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }

    setIsDark(newIsDark);
    updateDocumentClass(newIsDark);
  }, [theme, isReady]);

  // 应用强调色
  useEffect(() => {
    if (!isReady) return;
    document.documentElement.setAttribute("data-accent", accentColor);
  }, [accentColor, isReady]);

  const updateDocumentClass = (dark: boolean) => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
    } catch (e) {
      console.error("Failed to save theme to localStorage:", e);
    }
  }, []);

  const setAccentColor = useCallback((newColor: AccentColor) => {
    setAccentColorState(newColor);
    try {
      localStorage.setItem(COLOR_KEY, newColor);
    } catch (e) {
      console.error("Failed to save accent color to localStorage:", e);
    }
  }, []);

  const value = {
    theme,
    accentColor,
    setTheme,
    setAccentColor,
    isDark,
    isReady,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  return context;
}
