"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  isThemeName,
  type ThemeName,
} from "@/types/theme";

interface ThemeContextValue {
  theme: ThemeName;
  defaultTheme: ThemeName;
  setTheme: (next: ThemeName) => void;
  cycleTheme: () => void;
  resetToDefault: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_ORDER: readonly ThemeName[] = ["black", "white", "signature", "green"];
const listeners = new Set<() => void>();

function emitThemeChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      const next = isThemeName(event.newValue) ? event.newValue : DEFAULT_THEME;
      document.documentElement.setAttribute("data-theme", next);
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function readClientTheme(fallback: ThemeName): ThemeName {
  if (typeof window === "undefined") return fallback;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemeName(stored)) return stored;
  } catch {
    // Ignore storage access errors (private browsing, etc.)
  }
  const attr = document.documentElement.getAttribute("data-theme");
  if (isThemeName(attr)) return attr;
  return fallback;
}

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: ThemeName;
}

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
}: ThemeProviderProps) {
  const theme = useSyncExternalStore(
    subscribe,
    () => readClientTheme(defaultTheme),
    () => defaultTheme
  );

  const setTheme = useCallback((next: ThemeName) => {
    if (typeof window === "undefined") return;
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
    emitThemeChange();
  }, []);

  const cycleTheme = useCallback(() => {
    const current = readClientTheme(defaultTheme);
    const nextIndex = (THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length;
    setTheme(THEME_ORDER[nextIndex]);
  }, [defaultTheme, setTheme]);

  const resetToDefault = useCallback(() => {
    setTheme(defaultTheme);
  }, [defaultTheme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      defaultTheme,
      setTheme,
      cycleTheme,
      resetToDefault,
    }),
    [theme, defaultTheme, setTheme, cycleTheme, resetToDefault]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
