'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { FeedbackPanel } from '@/components/FeedbackPanel';
import { FloatingBottomNav } from '@/components/FloatingBottomNav';

type FooterVariant = 'landing' | 'compact' | 'none';

interface PublicShellProps {
  children: React.ReactNode;
  /** Tampilkan tombol menu di header mobile (dipakai landing page). */
  menu?: boolean;
  /** Footer mengikuti frame: landing (4 kolom + compact), compact, atau tanpa footer. */
  footer?: FooterVariant;
  /** Teks footer compact di mobile; default versi dashboard/live cam. */
  footerNote?: string;
}

const PUBLIC_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/live-cam', label: 'Live Cam' },
];

function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('relative block h-[30px] w-[30px] shrink-0 lg:h-[38px] lg:w-[38px]', className)}>
      <Image
        src="/assets/figcraft/logo.png"
        alt=""
        width={32}
        height={32}
        priority
        className="absolute left-[2px] top-[2px] h-[26px] w-[26px] lg:left-[3px] lg:top-[3px] lg:h-8 lg:w-8"
      />
    </span>
  );
}

function DevelopmentBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-[24px] border border-gw-border bg-gw-track px-3 py-2">
      <span className="h-[6px] w-[6px] rounded-full bg-[#F59E0B]" aria-hidden="true" />
      <span className="text-[12px] font-semibold text-gw-muted">Development</span>
    </span>
  );
}

export function PublicShell({
  children,
  menu = false,
  footer = 'compact',
  footerNote = '© 2026 GreenWaste · Tahap development · data simulasi',
}: PublicShellProps) {
  const pathname = usePathname();
  const { toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const closeFeedback = useCallback(() => setFeedbackOpen(false), []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-gw-bg font-sans text-gw-ink">
      <header className="w-full bg-gw-card">
        <div
          className={cn(
            'flex w-full items-center justify-between px-4 py-2 lg:h-[76px] lg:px-12 lg:py-4',
            menu ? 'h-16 py-3' : 'h-14'
          )}
        >
          <Link
            href="/"
            aria-label="GreenWaste — beranda"
            className="flex items-center gap-2 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary lg:gap-3"
          >
            <BrandMark />
            <span className="flex flex-col items-start">
              <span className="text-[16px] font-bold text-gw-ink lg:text-[20px] lg:font-semibold">GreenWaste</span>
              <span className="hidden text-[12px] font-semibold tracking-[1.1px] text-gw-muted lg:block">
                AUTOMATED WASTE SORTING SYSTEM
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden lg:block">
              <DevelopmentBadge />
            </div>

            {/*
              Dua tombol statis (satu per tema), markup identik di server dan
              klien. `html.dark` dari skrip boot + varian `dark:` menentukan mana
              yang tampil, jadi tidak ada state tema di markup ini.
            */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed="false"
              aria-label="Ganti ke mode gelap"
              title="Ganti ke mode gelap"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gw-border bg-gw-track text-gw-body transition-colors hover:bg-gw-line hover:text-gw-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary dark:hidden"
            >
              <Moon className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed="true"
              aria-label="Ganti ke mode terang"
              title="Ganti ke mode terang"
              className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gw-border bg-gw-track text-gw-body transition-colors hover:bg-gw-line hover:text-gw-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary dark:flex"
            >
              <Sun className="h-5 w-5" aria-hidden="true" />
            </button>

            {menu && (
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="menu-publik"
                aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                className="flex h-[34px] w-[34px] flex-col items-center justify-center gap-[5px] rounded-lg bg-gw-bg lg:hidden"
              >
                <span className="h-[1.5px] w-[18px] bg-gw-subtle" aria-hidden="true" />
                <span className="h-[1.5px] w-[18px] bg-gw-subtle" aria-hidden="true" />
                <span className="h-[1.5px] w-[18px] bg-gw-subtle" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {menu && menuOpen && (
          <div id="menu-publik" className="border-t border-gw-border bg-gw-card px-4 py-3 lg:hidden">
            <nav aria-label="Navigasi publik mobile" className="flex flex-col gap-1">
              {PUBLIC_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-[14px] font-semibold text-gw-body hover:bg-gw-bg hover:text-gw-ink"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/admin"
                className="rounded-lg px-3 py-2 text-[12px] font-medium text-gw-muted hover:bg-gw-bg hover:text-gw-primary"
              >
                Login Admin
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {footer === 'landing' && (
        <footer className="hidden w-full bg-gw-bg lg:block">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-12 pb-[76px] pt-10">
            <div className="flex w-full items-start justify-between gap-10">
              <div className="flex w-full max-w-[420px] flex-col gap-3">
                <div className="flex items-center gap-3">
                  <BrandMark />
                  <span className="text-[16px] font-bold text-gw-ink">GreenWaste</span>
                </div>
                <p className="w-full max-w-[380px] text-[12px] leading-[1.6] text-gw-soft">
                  Sistem otomasi pemilahan sampah berbasis Computer Vision, IoT, dan robotika untuk mendukung
                  efisiensi pengelolaan sampah di TPA.
                </p>
                <span className="inline-flex w-fit items-center gap-2 rounded-[24px] border border-gw-border bg-gw-card px-3 py-2">
                  <span className="h-[6px] w-[6px] rounded-full bg-[#F59E0B]" aria-hidden="true" />
                  <span className="text-[12px] font-semibold text-gw-muted">Tahap development</span>
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-[12px] font-semibold tracking-[1.2px] text-gw-soft">Publik</p>
                <a href="#cara-kerja" className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary">
                  Cara Kerja
                </a>
                <a href="#teknologi" className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary">
                  Teknologi
                </a>
                <a href="#kategori" className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary">
                  Kategori Sampah
                </a>
                <button
                  type="button"
                  onClick={() => setFeedbackOpen(true)}
                  className="text-left text-[16px] text-gw-subtle transition-colors hover:text-gw-primary"
                >
                  Feedback
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-[12px] font-semibold tracking-[1.2px] text-gw-soft">Monitoring</p>
                <Link href="/dashboard" className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary">
                  Dashboard
                </Link>
                <Link href="/live-cam" className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary">
                  Live Camera
                </Link>
                <Link
                  href="/dashboard#status-perangkat"
                  className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary"
                >
                  Status Perangkat
                </Link>
                <Link
                  href="/live-cam#riwayat-deteksi"
                  className="text-[16px] text-gw-subtle transition-colors hover:text-gw-primary"
                >
                  Riwayat Deteksi
                </Link>
              </div>

              <div className="flex w-full max-w-[280px] flex-col gap-3 rounded-xl border border-gw-border bg-gw-card p-4">
                <p className="text-[16px] font-semibold text-gw-ink">Akses operator</p>
                <p className="w-full max-w-[244px] text-[12px] leading-[1.55] text-gw-muted">
                  Kontrol perangkat dan pengelolaan feedback hanya untuk operator terautentikasi.
                </p>
                <Link href="/admin" className="flex items-center gap-2 text-[12px] font-semibold text-gw-primary dark:text-emerald-400">
                  <span>Login Admin</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="h-[1px] w-full bg-gw-border" />

            <div className="flex w-full items-center justify-between">
              <p className="text-[12px] text-gw-soft">© 2026 GreenWaste · Proyek pengembangan sistem pemilahan sampah TPA</p>
              <p className="text-[12px] text-gw-soft">Kebijakan Privasi · Ketentuan Penggunaan</p>
            </div>
          </div>
        </footer>
      )}

      {footer !== 'none' && (
        <footer
          className={cn(
            'w-full bg-gw-bg px-5 lg:hidden',
            footer === 'landing' ? 'pb-20 pt-5' : 'pb-[76px] pt-4'
          )}
        >
          <div className="flex flex-col gap-2">
            <span
              className={cn(
                'font-bold text-gw-ink',
                footer === 'landing' ? 'text-[16px] leading-[22px]' : 'text-[12px] leading-4'
              )}
            >
              GreenWaste
            </span>
            <p className="text-[12px] leading-[1.5] text-gw-soft">{footerNote}</p>
          </div>
        </footer>
      )}

      <FloatingBottomNav />

      <button
        type="button"
        onClick={() => setFeedbackOpen(true)}
        aria-label="Kirim feedback"
        className="fixed bottom-[76px] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-[28px] bg-gw-accent shadow-[0_8px_24px_rgba(11,18,32,0.15)] transition-colors hover:bg-gw-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary dark:shadow-[0_10px_28px_rgba(0,0,0,0.55)] dark:ring-1 dark:ring-gw-border lg:bottom-6 lg:right-12"
      >
        <Image src="/assets/figcraft/feedback-launcher.png" alt="" width={24} height={24} className="h-6 w-6" />
      </button>

      <FeedbackPanel open={feedbackOpen} onClose={closeFeedback} />
    </div>
  );
}
