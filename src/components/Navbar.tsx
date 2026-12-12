'use client';

import React from 'react';
import Image from 'next/image';
import {
  Sparkles,
  Hand,
  Power,
  RotateCcw,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { SystemMode } from '@/types';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';

interface PublicNavbarProps {
  variant: 'public';
}

interface AdminNavbarProps {
  variant: 'admin';
  mode: SystemMode;
  onToggleMode: () => void;
  isEmergencyStopped: boolean;
  onEmergencyStop: () => void;
  onResetEmergency: () => void;
  onExitAdmin: () => void;
}

type NavbarProps = PublicNavbarProps | AdminNavbarProps;

export function Navbar(props: NavbarProps) {
  const { variant } = props;
  // Sumber tunggal state tema: context dari `ThemeProvider` di root layout.
  const { toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 -my-2 flex items-center justify-center flex-shrink-0">
            <Image
              src="/logo.svg"
              alt="Logo GreenWaste"
              width={64}
              height={64}
              className="w-full h-full object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)] dark:drop-shadow-[0_3px_10px_rgba(255,255,255,0.5)] transition-all duration-200"
              priority
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight leading-tight">
                GreenWaste
              </h1>
              {variant === 'admin' && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white dark:bg-emerald-500/20 dark:text-emerald-300">
                  Admin
                </span>
              )}
            </div>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-snug">
              {variant === 'admin'
                ? 'Panel Kontrol Pengurus & Teknisi'
                : 'Pemilah Sampah Otomatis'}
            </p>
          </div>
        </div>

        {/* Admin Status Pill */}
        {variant === 'admin' && (
          <div className="hidden lg:flex items-center">
            <div
              className={cn(
                'flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-sm font-medium transition-colors',
                props.isEmergencyStopped
                  ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300'
              )}
            >
              <span className="relative flex h-2.5 w-2.5">
                {!props.isEmergencyStopped && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                )}
                <span
                  className={cn(
                    'relative inline-flex rounded-full h-2.5 w-2.5',
                    props.isEmergencyStopped ? 'bg-rose-500' : 'bg-emerald-500'
                  )}
                />
              </span>
              <span>
                {props.isEmergencyStopped ? 'Mesin Berhenti' : 'Mesin Siap & Aktif'}
              </span>
            </div>
          </div>
        )}

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Theme Toggle (Always available) — dua tombol statis, dipilih `dark:` */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed="false"
            title="Ganti ke Tampilan Gelap"
            aria-label="Ganti ke Tampilan Gelap"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition-colors dark:hidden"
          >
            <Moon className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">Gelap</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed="true"
            title="Ganti ke Tampilan Terang"
            aria-label="Ganti ke Tampilan Terang"
            className="hidden items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition-colors dark:flex"
          >
            <Sun className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Terang</span>
          </button>

          {/* Admin-only controls */}
          {variant === 'admin' && (
            <>
              {/* Mode Switcher: Otomatis vs Manual */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 text-xs sm:text-sm font-medium">
                <button
                  type="button"
                  onClick={() => props.mode !== 'AUTO' && props.onToggleMode()}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                    props.mode === 'AUTO'
                      ? 'bg-emerald-700 text-white font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                  )}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Otomatis</span>
                </button>
                <button
                  type="button"
                  onClick={() => props.mode !== 'MANUAL' && props.onToggleMode()}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                    props.mode === 'MANUAL'
                      ? 'bg-amber-700 text-white font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                  )}
                >
                  <Hand className="w-3.5 h-3.5" />
                  <span>Manual</span>
                </button>
              </div>

              {/* Start / Stop Machine Button */}
              {props.isEmergencyStopped ? (
                <button
                  type="button"
                  onClick={props.onResetEmergency}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Nyalakan Mesin</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={props.onEmergencyStop}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-sm transition-all active:scale-95"
                >
                  <Power className="w-4 h-4" />
                  <span className="hidden sm:inline">Matikan Mesin</span>
                  <span className="sm:hidden">Stop</span>
                </button>
              )}

              {/* Exit to Public Page */}
              <button
                type="button"
                onClick={props.onExitAdmin}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar / Ke Halaman Publik</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
