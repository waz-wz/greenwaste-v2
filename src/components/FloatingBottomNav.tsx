'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Video,
  SlidersHorizontal,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PublicNavItem {
  href: string;
  label: string;
  icon: string;
  iconActive: string;
}

interface AdminNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  { href: '/', label: 'Home', icon: '/assets/figcraft/nav-home.svg', iconActive: '/assets/figcraft/nav-home-active.svg' },
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: '/assets/figcraft/nav-dashboard.svg',
    iconActive: '/assets/figcraft/nav-dashboard-active.svg',
  },
  {
    href: '/live-cam',
    label: 'Live Cam',
    icon: '/assets/figcraft/nav-livecam.svg',
    iconActive: '/assets/figcraft/nav-livecam-active.svg',
  },
];

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/setting', label: 'Setting', icon: SlidersHorizontal },
  { href: '/admin/statistik', label: 'Statistik', icon: BarChart3 },
  { href: '/admin/ulasan', label: 'Ulasan', icon: MessageSquare },
  { href: '/admin/live-cam', label: 'Live Cam', icon: Video },
];

interface FloatingBottomNavProps {
  variant?: 'public' | 'admin';
}

export function FloatingBottomNav({ variant = 'public' }: FloatingBottomNavProps) {
  const pathname = usePathname();
  const isAdmin = variant === 'admin';

  if (isAdmin) {
    return (
      <nav
        aria-label="Navigasi Panel Admin"
        className="fixed bottom-4 left-1/2 z-50 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 md:bottom-5"
      >
        <div className="flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/90 p-1 shadow-xl shadow-slate-900/10 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/90 dark:shadow-black/40">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm',
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigasi Utama Publik"
      className="fixed bottom-5 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[22rem] -translate-x-1/2 sm:max-w-[16rem] lg:bottom-6 lg:w-auto lg:max-w-none"
    >
      <div className="flex items-center gap-1 rounded-full border border-gw-border bg-gw-card p-1 shadow-[0_8px_24px_rgba(11,18,32,0.12)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.55)]">
        {PUBLIC_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex h-[42px] min-w-0 flex-1 items-center justify-center rounded-full text-[12px] font-semibold transition-colors',
                'lg:h-auto lg:flex-none lg:gap-2 lg:whitespace-nowrap lg:px-4 lg:py-3',
                isActive ? 'bg-gw-primary text-white' : 'text-gw-body hover:bg-gw-bg hover:text-gw-ink'
              )}
            >
              <Image
                src={isActive ? item.iconActive : item.icon}
                alt=""
                width={18}
                height={18}
                className="h-[clamp(16px,4vw,18px)] w-[clamp(16px,4vw,18px)] shrink-0 lg:h-[18px] lg:w-[18px]"
              />
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
