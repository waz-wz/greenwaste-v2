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
              'rounded-2xl border p-4 flex flex-col justify-between transition-all duration-200 shadow-sm',
              isFull
                ? 'bg-rose-50/70 border-rose-300 dark:bg-rose-950/25 dark:border-rose-500/60'
                : isWarning
                ? 'bg-amber-50/70 border-amber-300 dark:bg-amber-950/20 dark:border-amber-500/50'
                : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700'
            )}
          >
            {/* Top Row: Icon + Name + Status Pill */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    backgroundColor: `${meta.color}20`,
                    color: meta.color,
                  }}
                >
                  <WasteIcon category={bin.id} className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  {bin.name}
                </h4>
              </div>

              {/* Status Badge */}
              <div>
                {isFull ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40">
                    <AlertTriangle className="w-3 h-3" />
                    Penuh!
                  </span>
                ) : isWarning ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40">
                    <AlertTriangle className="w-3 h-3" />
                    Hampir Penuh
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    Aman
                  </span>
                )}
              </div>
            </div>

            {/* Progress Bar & Percentage */}
            <div className="my-3.5">
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Isi Tong
                </span>
                <span className={cn('font-extrabold text-base', meta.lightTextClass)}>
                  {bin.capacityPercent}%
                </span>
              </div>

              <div className="w-full bg-slate-100 dark:bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-200/70 dark:border-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${bin.capacityPercent}%`,
                    backgroundColor: meta.color,
                  }}
                />
              </div>
            </div>

            {/* Bottom Row: Item count & Kosongkan button */}
            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                {bin.itemCount} / {bin.maxItems} sampah
              </span>

              <button
                type="button"
                onClick={() => onEmptyBin(bin.id)}
                title={`Kosongkan tong ${bin.name}`}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors',
                  isFull || isWarning
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700'
                )}
              >
                <Trash2 className="w-3 h-3" />
                <span>Kosongkan</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
