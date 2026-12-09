'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

export const THEME_STORAGE_KEY = 'greenwaste-theme';

export type Theme = 'light' | 'dark';

type ThemeContextValue = {
  theme: Theme;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
}

function readStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function persistTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // localStorage bisa diblokir (mode privat); tema tetap berlaku untuk sesi ini.
  }
}

/**
 * Satu-satunya pemilik state tema. Skrip inline di `layout.tsx` memasang class
 * `dark` sebelum paint; provider ini menyelaraskan state React dengan DOM
 * tersebut sesudah hidrasi tanpa memicu flash.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Render awal selalu terang agar cocok dengan HTML dari server; nilai
  // tersimpan diterapkan di useLayoutEffect (sebelum paint, setelah hidrasi).
  const [theme, setThemeState] = useState<Theme>('light');

  useLayoutEffect(() => {
    const stored = readStoredTheme();
    applyTheme(stored);
    setThemeState(stored);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next);
    persistTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      persistTheme(next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, isDark: theme === 'dark', setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return context;
}
