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
} from 'lucide-react';
import { SystemMode } from '@/types';
import { cn } from '@/lib/utils';

interface NavbarProps {
  mode: SystemMode;
  onToggleMode: () => void;
  isEmergencyStopped: boolean;
  onEmergencyStop: () => void;
  onResetEmergency: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Navbar({
  mode,
  onToggleMode,
  isEmergencyStopped,
  onEmergencyStop,
  onResetEmergency,
  isDark,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-16 h-16 -my-2.5 flex items-center justify-center flex-shrink-0">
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
            <h1 className="font-bold text-lg sm:text-xl text-slate-900 dark:text-white tracking-tight leading-tight">
              GreenWaste
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Pemilah Sampah Otomatis
            </p>
          </div>
        </div>

        {/* Status Pill (Simple & Friendly) */}
        <div className="hidden md:flex items-center">
          <div
            className={cn(
              'flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-sm font-medium transition-colors',
              isEmergencyStopped
                ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300'
            )}
          >
            <span className="relative flex h-2.5 w-2.5">
              {!isEmergencyStopped && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              )}
              <span
                className={cn(
                  'relative inline-flex rounded-full h-2.5 w-2.5',
                  isEmergencyStopped ? 'bg-rose-500' : 'bg-emerald-500'
                )}
              />
            </span>
            <span>{isEmergencyStopped ? 'Mesin Berhenti' : 'Mesin Siap & Aktif'}</span>
          </div>
        </div>

        {/* Controls: Theme Toggle, Mode Toggle & Stop Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle (White Mode / Dark Mode) */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Ganti ke Tampilan Terang' : 'Ganti ke Tampilan Gelap'}
            aria-label={isDark ? 'Ganti ke Tampilan Terang' : 'Ganti ke Tampilan Gelap'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs sm:text-sm font-medium transition-colors"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">Gelap</span>
              </>
            )}
          </button>

          {/* Simple Mode Toggle: Otomatis vs Manual */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => mode !== 'AUTO' && onToggleMode()}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                mode === 'AUTO'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Otomatis</span>
            </button>
            <button
              type="button"
              onClick={() => mode !== 'MANUAL' && onToggleMode()}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                mode === 'MANUAL'
                  ? 'bg-amber-500 text-white font-semibold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <Hand className="w-3.5 h-3.5" />
              <span>Manual</span>
            </button>
          </div>

          {/* Emergency Stop / Resume Button */}
          {isEmergencyStopped ? (
            <button
              type="button"
              onClick={onResetEmergency}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nyalakan Lagi</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onEmergencyStop}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-sm transition-all active:scale-95"
            >
              <Power className="w-4 h-4" />
              <span className="hidden sm:inline">Matikan Mesin</span>
              <span className="sm:hidden">Stop</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
