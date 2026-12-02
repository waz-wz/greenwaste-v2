'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, MonitorDot } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MenuEntry {
  href: string;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ENTRIES: MenuEntry[] = [
  { href: '/', label: 'Beranda', short: 'Beranda', icon: Home },
  { href: '/monitor', label: 'Dashboard Utama', short: 'Dashboard', icon: LayoutGrid },
  { href: '/monitor/v1', label: 'V1 · Operator Console', short: 'V1', icon: MonitorDot },
];

const IDLE_HIDE_MS = 2500;

interface FloatingMenuProps {
  /** Berapa lama tanpa gerakan mouse sebelum menu disembunyikan. */
  idleHideMs?: number;
  /** Tema visual: gelap ala konsol, atau terang untuk landing page. */
  theme?: 'dark' | 'light';
}

/**
 * Menu navigasi mengambang yang otomatis bersembunyi.
 *
 * - Muncul saat mouse bergerak, sembunyi setelah `idleHideMs` tanpa gerakan.
 * - Selalu terlihat saat disentuh/difokus (keyboard) atau saat drawer terbuka,
 *   supaya navigasi tidak pernah mustahil diakses.
 * - Tidak memakai ruang layout, jadi tidak menggeser kamera.
 */
export function FloatingMenu({ idleHideMs = IDLE_HIDE_MS, theme = 'dark' }: FloatingMenuProps) {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const reveal = useCallback(() => {
    setIsVisible(true);
    clearTimer();
    timeoutRef.current = setTimeout(() => setIsVisible(false), idleHideMs);
  }, [clearTimer, idleHideMs]);

  useEffect(() => {
    // Hanya perangkat bermouse: mousemove tidak pernah terpicu di layar sentuh.
    const onPointerMove = () => reveal();
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('pointerdown', onPointerMove);

    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      clearTimer();
    };
  }, [reveal, clearTimer]);

  // Tutup drawer saat rute berubah.
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen]);

  // Tertahan selama kursor ada di area menu atau drawer terbuka.
  const isPinned = isHovered || isDrawerOpen;
  const show = isVisible || isPinned;

  return (
    <>
      <div
        onMouseEnter={() => {
          setIsHovered(true);
          clearTimer();
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          reveal();
        }}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        className={cn(
          'fixed bottom-3 left-1/2 z-[80] -translate-x-1/2 transition-all duration-300 ease-out',
          show
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        )}
      >
        <nav
          aria-label="Navigasi utama"
          className={cn(
            'flex items-center gap-1 rounded-full border p-1.5 shadow-xl backdrop-blur-md',
            theme === 'dark'
              ? 'border-[#22303d] bg-[#0b1219]/95 shadow-black/40'
              : 'border-slate-200 bg-white/95 shadow-slate-900/10'
          )}
        >
          {ENTRIES.map((entry) => {
            const Icon = entry.icon;
            const isActive = pathname === entry.href;
            return (
              <Link
                key={entry.href}
                href={entry.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm',
                  isActive
                    ? theme === 'dark'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-emerald-50 text-emerald-700'
                    : theme === 'dark'
                      ? 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{entry.short}</span>
              </Link>
            );
          })}

          <span
            className={cn(
              'mx-1.5 h-6 w-px',
              theme === 'dark' ? 'bg-[#22303d]' : 'bg-slate-200'
            )}
            aria-hidden
          />

          <button
            type="button"
            onClick={() => setIsDrawerOpen((open) => !open)}
            aria-expanded={isDrawerOpen}
            aria-haspopup="dialog"
            aria-label="Menu lengkap"
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm',
              theme === 'dark'
                ? 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
            )}
          >
            <span className="text-sm tracking-[0.2em]">···</span>
            <span className="hidden sm:inline">Menu</span>
          </button>
        </nav>
      </div>

      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-[85]"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi lengkap"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setIsDrawerOpen(false)}
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
          />

          <div
            className={cn(
              'absolute bottom-16 left-1/2 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border shadow-2xl',
              theme === 'dark'
                ? 'border-[#22303d] bg-[#0b1219]'
                : 'border-slate-200 bg-white'
            )}
          >
            <div
              className={cn(
                'border-b px-4 py-2.5',
                theme === 'dark' ? 'border-[#16202b]' : 'border-slate-200'
              )}
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500">
                Navigasi
              </span>
            </div>

            <nav className="p-2">
              {ENTRIES.map((entry) => {
                const Icon = entry.icon;
                const isActive = pathname === entry.href;
                return (
                  <Link
                    key={entry.href}
                    href={entry.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                      isActive
                        ? theme === 'dark'
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : 'bg-emerald-50 text-emerald-700'
                        : theme === 'dark'
                          ? 'text-slate-300 hover:bg-white/5'
                          : 'text-slate-700 hover:bg-slate-100'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {entry.label}
                  </Link>
                );
              })}
            </nav>

            <p
              className={cn(
                'border-t px-4 py-2.5 text-[10px] text-slate-500',
                theme === 'dark' ? 'border-[#16202b]' : 'border-slate-200'
              )}
            >
              GreenWaste · Pemilah Sampah Pintar
            </p>
          </div>
        </div>
      )}
    </>
  );
}
