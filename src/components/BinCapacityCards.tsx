'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { BinStatus, WasteCategory } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface BinCapacityCardsProps {
  bins: BinStatus[];
  readOnly?: boolean;
  onEmptyBin?: (category: WasteCategory) => void;
}

export function BinCapacityCards({
  bins,
  readOnly = false,
  onEmptyBin,
}: BinCapacityCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {bins.map((bin) => {
        const meta = WASTE_CATEGORIES[bin.id];
        const isFull = bin.capacityPercent >= 90;
        const isWarning = bin.capacityPercent >= 75 && !isFull;

        return (
          <div
            key={bin.id}
            className={cn(
              'rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-all duration-200 shadow-sm overflow-hidden',
              isFull
                ? 'bg-rose-100/90 border-rose-400 ring-2 ring-rose-500/30 dark:bg-rose-950/50 dark:border-rose-500'
                : isWarning
                ? 'bg-amber-50/80 border-amber-300 dark:bg-amber-950/25 dark:border-amber-500/60'
                : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700'
            )}
          >
            {/* Row 1: Large Icon + Category Name + Percentage */}
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={cn(
                    'rounded-xl flex items-center justify-center shrink-0',
                    readOnly ? 'w-11 h-11 sm:w-12 sm:h-12' : 'w-10 h-10'
                  )}
                  style={{
                    backgroundColor: `${meta.color}22`,
                    color: meta.color,
                  }}
                >
                  <WasteIcon
                    category={bin.id}
                    className={readOnly ? 'w-6 h-6' : 'w-5 h-5'}
                  />
                </div>
                <h4
                  className={cn(
                    'font-bold text-slate-900 dark:text-white truncate',
                    readOnly ? 'text-lg sm:text-xl' : 'text-base'
                  )}
                >
                  {bin.name}
                </h4>
              </div>

              <span
                className={cn(
                  'font-extrabold shrink-0',
                  readOnly ? 'text-xl sm:text-2xl' : 'text-lg',
                  isFull ? 'text-rose-700 dark:text-rose-300' : meta.lightTextClass
                )}
              >
                {bin.capacityPercent}%
              </span>
            </div>

            {/* Row 2: Progress Bar */}
            <div className="w-full bg-white/80 dark:bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${bin.capacityPercent}%`,
                  backgroundColor: isFull ? '#e11d48' : meta.color,
                }}
              />
            </div>

            {/* Row 3: Status Badge & Item Count */}
            <div className="flex flex-col gap-2">
              <div>
                {isFull ? (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-sm sm:text-base font-bold text-center leading-tight bg-rose-600 text-white shadow-sm">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>PENUH! Segera Kosongkan</span>
                  </span>
                ) : isWarning ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm sm:text-base font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Hampir Penuh</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm sm:text-base font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Masih Muat</span>
                  </span>
                )}
              </div>

              <p className="text-base text-slate-600 dark:text-slate-300 font-medium">
                {bin.itemCount} / {bin.maxItems} sampah
              </p>
            </div>

            {/* Row 4: Kosongkan Button (Admin Only) */}
            {!readOnly && onEmptyBin && (
              <button
                type="button"
                onClick={() => onEmptyBin(bin.id)}
                title={`Kosongkan tong ${bin.name}`}
                className={cn(
                  'w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap',
                  isFull || isWarning
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700'
                )}
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
