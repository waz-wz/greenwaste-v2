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
    label: 'Landing Page',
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
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1.5rem)]"
    >
      <div className="flex items-center gap-1 p-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-xl shadow-slate-900/10 dark:shadow-black/40">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              className={cn(
                'flex items-center rounded-full font-semibold whitespace-nowrap transition-all',
                isAdmin
                  ? 'gap-1.5 px-3 sm:px-4 py-2.5 text-xs sm:text-sm'
                  : 'gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 text-xs sm:text-sm',
                isActive
                  ? isAdmin
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-600'
                    : 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className={isAdmin ? 'hidden sm:inline' : undefined}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
