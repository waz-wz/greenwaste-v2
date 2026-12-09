'use client';

import { useThemeContext } from '@/context/ThemeContext';

/**
 * Konsumen tunggal state tema. State dimiliki `ThemeProvider` di root layout,
 * jadi semua komponen membaca nilai yang sama.
 */
export function useTheme() {
  return useThemeContext();
}
