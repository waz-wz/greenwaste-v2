'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { BinStatus, WasteCategory } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface BinCapacityCardsProps {
  bins: BinStatus[];
  onEmptyBin: (category: WasteCategory) => void;
}

export function BinCapacityCards({ bins, onEmptyBin }: BinCapacityCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
      {bins.map((bin) => {
        const meta = WASTE_CATEGORIES[bin.id];
        const isFull = bin.capacityPercent >= 95;
        const isWarning = bin.capacityPercent >= 80 && !isFull;

        return (
          <div
            key={bin.id}
            className={cn(
              'rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all duration-200 shadow-sm overflow-hidden',
              isFull
                ? 'bg-rose-50/70 border-rose-300 dark:bg-rose-950/25 dark:border-rose-500/60'
                : isWarning
                ? 'bg-amber-50/70 border-amber-300 dark:bg-amber-950/20 dark:border-amber-500/50'
                : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700'
            )}
          >
            {/* Row 1: Icon + Name + Percentage */}
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${meta.color}20`,
                    color: meta.color,
                  }}
                >
                  <WasteIcon category={bin.id} className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                  {bin.name}
                </h4>
              </div>

              <span className={cn('font-extrabold text-base shrink-0', meta.lightTextClass)}>
                {bin.capacityPercent}%
              </span>
            </div>

            {/* Row 2: Progress Bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-200/70 dark:border-slate-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${bin.capacityPercent}%`,
                  backgroundColor: meta.color,
                }}
              />
            </div>

            {/* Row 3: Status Pill + Item Count */}
            <div className="flex items-center justify-between gap-2">
              {isFull ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>Penuh!</span>
                </span>
              ) : isWarning ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>Hampir Penuh</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>Aman</span>
                </span>
              )}

              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                {bin.itemCount}/{bin.maxItems}
              </span>
            </div>

            {/* Row 4: Clean Kosongkan Button */}
            <button
              type="button"
              onClick={() => onEmptyBin(bin.id)}
              title={`Kosongkan tong ${bin.name}`}
              className={cn(
                'w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap',
                isFull || isWarning
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700'
              )}
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Kosongkan</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
