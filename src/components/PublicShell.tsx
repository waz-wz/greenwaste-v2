'use client';

import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Navbar } from '@/components/Navbar';
import { FloatingBottomNav } from '@/components/FloatingBottomNav';

interface PublicShellProps {
  children: React.ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#f5f7f6] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Header Publik (Bersih tanpa tombol kontrol mesin / mode switcher) */}
      <Navbar variant="public" isDark={isDark} onToggleTheme={toggleTheme} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5 sm:px-6 sm:py-7 space-y-7">
        {children}
      </main>

      {/* Footer dengan Link Kecil Login Admin + Padding Bawah cukup agar tidak tertutup Floating Nav */}
      <footer className="border-t border-slate-200 dark:border-slate-800 pt-5 pb-28 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span>GreenWaste • Pemilah Sampah Pintar untuk Desa Bersih</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Login Admin</span>
          </Link>
        </div>
      </footer>

      {/* Floating Bottom Navigation Bar */}
      <FloatingBottomNav />
    </div>
  );
}
