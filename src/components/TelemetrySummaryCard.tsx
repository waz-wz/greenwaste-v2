'use client';

import React from 'react';
import { Recycle } from 'lucide-react';
import { SystemTelemetry, BinStatus } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface TelemetrySummaryCardProps {
  telemetry: SystemTelemetry;
  bins: BinStatus[];
}

export function TelemetrySummaryCard({ telemetry, bins }: TelemetrySummaryCardProps) {
  const dominantMeta = WASTE_CATEGORIES[telemetry.dominantCategory];
  const totalBinItems = bins.reduce((acc, curr) => acc + curr.itemCount, 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* 1: Total Sampah Dipilah Hari Ini */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between gap-3 transition-colors">
        <div>
          <span className="text-base font-medium text-slate-600 dark:text-slate-300">
            Total Sampah Dipilah Hari Ini
          </span>
          <div className="flex items-baseline gap-2.5 mt-1.5">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
              {telemetry.totalSortedToday.toLocaleString()}
            </h3>
            <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
              sampah
            </span>
          </div>
          <span className="text-base text-slate-500 dark:text-slate-400 mt-1 block">
            {totalBinItems} sampah berada di tong saat ini
          </span>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <Recycle className="w-7 h-7" />
        </div>
      </div>

      {/* 2: Sampah Terbanyak Hari Ini */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between gap-3 transition-colors">
        <div>
          <span className="text-base font-medium text-slate-600 dark:text-slate-300">
            Sampah Terbanyak Hari Ini
          </span>
          <div className="flex items-center gap-2.5 mt-1.5">
            <h3 className={cn('text-2xl sm:text-3xl font-extrabold', dominantMeta.lightTextClass)}>
              {telemetry.dominantCategory}
            </h3>
            <span
              className={cn(
                'text-sm font-bold px-2.5 py-0.5 rounded-full border',
                dominantMeta.lightTextClass
              )}
              style={{
                backgroundColor: `${dominantMeta.color}18`,
                borderColor: `${dominantMeta.color}40`,
              }}
            >
              {telemetry.dominantPercentage}%
            </span>
          </div>
          <span className="text-base text-slate-500 dark:text-slate-400 mt-1 block">
            Paling sering masuk ke mesin hari ini
          </span>
        </div>

        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center border shrink-0"
          style={{
            backgroundColor: `${dominantMeta.color}18`,
            borderColor: `${dominantMeta.color}30`,
            color: dominantMeta.color,
          }}
        >
          <WasteIcon category={telemetry.dominantCategory} className="w-7 h-7" />
        </div>
      </div>
    </div>
  );
}
