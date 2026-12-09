'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  LayoutDashboard,
  Video,
  SlidersHorizontal,
  BarChart3,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PUBLIC_NAV_ITEMS: NavItem[] = [
  {
    href: '/',
    label: 'Home',
    icon: Home,
  },
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/live-cam',
    label: 'Live Cam',
    icon: Video,
  },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    href: '/admin',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/admin/setting',
    label: 'Setting',
    icon: SlidersHorizontal,
  },
  {
    href: '/admin/statistik',
    label: 'Statistik',
    icon: BarChart3,
  },
  {
    href: '/admin/ulasan',
    label: 'Ulasan',
    icon: MessageSquare,
  },
  {
    href: '/admin/live-cam',
    label: 'Live Cam',
    icon: Video,
  },
];

interface FloatingBottomNavProps {
  variant?: 'public' | 'admin';
}

export function FloatingBottomNav({ variant = 'public' }: FloatingBottomNavProps) {
  const pathname = usePathname();
  const isAdmin = variant === 'admin';
  const navItems = isAdmin ? ADMIN_NAV_ITEMS : PUBLIC_NAV_ITEMS;

  return (
    <nav
      aria-label={isAdmin ? 'Navigasi Panel Admin' : 'Navigasi Utama Publik'}
      className={cn(
        'fixed bottom-4 left-1/2 z-50 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 md:bottom-5',
        !isAdmin && 'md:hidden'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-1 rounded-full border p-1 backdrop-blur-md',
          isAdmin
            ? 'border-slate-200/90 bg-white/90 shadow-xl shadow-slate-900/10 dark:border-slate-700/80 dark:bg-slate-900/90 dark:shadow-black/40'
            : 'border-gw-border bg-white shadow-[0_8px_24px_rgba(11,18,32,0.12)]'
        )}
      >
        {navItems.map((item) => {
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
                'flex items-center rounded-full font-semibold whitespace-nowrap transition-all',
                isAdmin
                  ? 'gap-1.5 px-3 sm:px-4 py-2.5 text-xs sm:text-sm'
                  : 'gap-2 px-4 py-3 text-[12px]',
                isActive
                  ? isAdmin
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-600'
                    : 'bg-gw-primary text-white'
                  : isAdmin
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    : 'text-gw-body hover:bg-gw-bg hover:text-gw-ink'
              )}
            >
              <Icon className={cn('shrink-0', isAdmin ? 'h-4 w-4' : 'h-[18px] w-[18px]')} aria-hidden="true" />
              <span className={isAdmin ? 'hidden sm:inline' : undefined}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
