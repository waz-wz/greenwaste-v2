'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FeedbackPanel } from '@/components/FeedbackPanel';
import { FloatingBottomNav } from '@/components/FloatingBottomNav';

interface PublicShellProps {
  children: React.ReactNode;
  /** Tampilkan tombol menu di header mobile (dipakai landing page). */
  menu?: boolean;
}

const PUBLIC_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/live-cam', label: 'Live Cam' },
];

function FeedbackGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12,15q0.43,0 0.71-0.29T13,14t-0.29-0.71T12,13t-0.71,0.29T11,14t0.29,0.71T12,15Zm-1-4h2V5H11v6ZM2,22V4Q2,3.17 2.59,2.59T4,2H20q0.83,0 1.41,0.59T22,4V16q0,0.82-0.59,1.41T20,18H6L2,22Zm3.15-6H20V4H4V17.13L5.15,16ZM4,16V4V16Z" />
    </svg>
  );
}

export function PublicShell({ children, menu = false }: PublicShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const closeFeedback = useCallback(() => setFeedbackOpen(false), []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-gw-bg font-sans text-gw-ink">
      <header className="sticky top-0 z-40 border-b border-gw-border bg-white">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1120px] items-center justify-between gap-3 px-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary"
          >
            <Image src="/logo.svg" alt="" width={30} height={30} className="h-[30px] w-[30px]" priority />
            <span className="text-[16px] font-bold text-gw-ink">GreenWaste</span>
          </Link>

          <nav aria-label="Navigasi publik" className="hidden items-center gap-1 md:flex">
            {PUBLIC_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-4 py-2 text-[13px] font-semibold transition-colors',
                    isActive
                      ? 'bg-[#ECFDF5] text-gw-primary'
                      : 'text-gw-body hover:bg-gw-bg hover:text-gw-ink'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <span className="mx-2 h-5 w-px bg-gw-border" aria-hidden="true" />
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium text-gw-muted transition-colors hover:text-gw-primary"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Login Admin</span>
            </Link>
          </nav>

          {menu && (
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-publik"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg bg-gw-bg text-gw-body md:hidden"
            >
              {menuOpen ? (
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {menu && menuOpen && (
          <div id="menu-publik" className="border-t border-gw-border bg-white px-4 py-3 md:hidden">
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
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium text-gw-muted hover:bg-gw-bg hover:text-gw-primary"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Login Admin</span>
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-gw-border bg-gw-bg px-5 pb-28 pt-5 md:pb-8">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-gw-ink">GreenWaste</span>
            <Link
              href="/admin"
              className="text-[12px] font-medium text-gw-muted transition-colors hover:text-gw-primary"
            >
              Login Admin
            </Link>
          </div>
          <p className="text-[12px] leading-[1.5] text-gw-soft">
            © 2026 GreenWaste · Tahap development
          </p>
        </div>
      </footer>

      <FloatingBottomNav />

      <button
        type="button"
        onClick={() => setFeedbackOpen(true)}
        aria-label="Kirim feedback"
        className="fixed bottom-[88px] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gw-accent text-white shadow-[0_8px_24px_rgba(11,18,32,0.15)] transition-colors hover:bg-gw-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary md:bottom-6 md:right-6"
      >
        <FeedbackGlyph className="h-6 w-6" />
      </button>

      <FeedbackPanel open={feedbackOpen} onClose={closeFeedback} />
    </div>
  );
}
