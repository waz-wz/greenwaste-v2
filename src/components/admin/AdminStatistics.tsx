'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Gauge, Layers, Percent, RefreshCw } from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { useTheme } from '@/hooks/useTheme';
import { AdminShell } from '@/components/AdminShell';
import { CompositionCharts } from '@/components/CompositionCharts';
import { WasteCategory } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { errorMessage } from '@/lib/api';
import { statsService, StatsPeriod, StatsSummaryDto } from '@/services/statsService';
import { cn } from '@/lib/utils';

const PERIOD_OPTIONS: { value: StatsPeriod; label: string }[] = [
  { value: 'today', label: 'Hari Ini' },
  { value: '24h', label: '24 Jam' },
  { value: '7d', label: '7 Hari' },
  { value: '30d', label: '30 Hari' },
  { value: 'all', label: 'Semua' },
];

export function AdminStatistics() {
  const { bins } = useWaste();
  const { isDark } = useTheme();
  const [period, setPeriod] = useState<StatsPeriod>('today');
  const [stats, setStats] = useState<StatsSummaryDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    statsService
      .getSummary(period)
      .then((data) => {
        if (!active) return;
        setStats(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(errorMessage(err, 'Gagal memuat statistik dari server.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, reloadToken]);

  const cards = [
    {
      label: 'Total Objek Terdeteksi',
      value: stats ? stats.total_objects.toLocaleString('id-ID') : '—',
      icon: Layers,
    },
    {
      label: 'Total Sesi Deteksi',
      value: stats ? stats.total_runs.toLocaleString('id-ID') : '—',
      icon: BarChart3,
    },
    {
      label: 'Rata-rata Keyakinan',
      value: stats ? `${stats.average_confidence.toFixed(1)}%` : '—',
      icon: Percent,
    },
    {
      label: 'Throughput per Jam',
      value: stats ? stats.throughput_per_hour.toFixed(1) : '—',
      icon: Gauge,
    },
  ];

  return (
    <AdminShell>
      <section className="space-y-2" aria-label="Statistik Pemilahan">
        <h2 className="text-[22px] sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight">
          Statistik Pemilahan
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-400">
          Ringkasan hasil deteksi dan komposisi sampah yang tercatat di server.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 text-xs sm:text-sm font-medium">
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPeriod(option.value)}
              className={cn(
                'px-3 sm:px-3.5 py-1.5 rounded-lg transition-all whitespace-nowrap',
                period === option.value
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setReloadToken((token) => token + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
        >
          <RefreshCw className={cn('w-4 h-4', isLoading && 'animate-spin')} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {error && (
        <p className="text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Icon className="w-4 h-4" />
                <span className="text-xs sm:text-sm font-medium">{card.label}</span>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <CompositionCharts bins={bins} isDark={isDark} />

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Komposisi Hasil Deteksi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Berdasarkan riwayat deteksi tersimpan pada periode terpilih.
            </p>
          </div>

          {isLoading && !stats ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Memuat statistik...
            </p>
          ) : !stats || stats.total_objects === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Belum ada data deteksi pada periode ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {stats.categories.map((item) => {
                const meta = WASTE_CATEGORIES[item.category as WasteCategory];
                return (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className={cn('font-bold', meta.lightTextClass)}>
                        {item.category}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300 font-medium">
                        {item.count.toLocaleString('id-ID')} • {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(item.percentage, 100)}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
