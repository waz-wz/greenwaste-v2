'use client';

import React from 'react';
import { Bot, RotateCcw } from 'lucide-react';
import { BinStatus, WasteCategory } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from '@/components/WasteIcon';
import { cn } from '@/lib/utils';

interface ArmAngleControlsProps {
  bins: BinStatus[];
  onChange: (category: WasteCategory, angle: number) => void;
  onReset: (category: WasteCategory) => void;
  disabled?: boolean;
}

export function ArmAngleControls({
  bins,
  onChange,
  onReset,
  disabled = false,
}: ArmAngleControlsProps) {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-4 transition-colors">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0">
          <Bot className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Sudut Armbot</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Atur posisi penempatan sampah untuk setiap kategori. Rentang -75° sampai 75°.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {bins.map((bin) => {
          const meta = WASTE_CATEGORIES[bin.id];
          const defaultAngle = meta.servoTargetAngle;
          const isDefault = bin.servoTargetAngle === defaultAngle;

          return (
            <div
              key={bin.id}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                  <WasteIcon category={bin.id} className="w-4 h-4 shrink-0" />
                  {bin.name}
                </span>
                <span
                  className="text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-lg border whitespace-nowrap bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                  style={{ borderColor: `${bin.color}55` }}
                >
                  {bin.servoTargetAngle > 0 ? '+' : ''}
                  {bin.servoTargetAngle}°
                </span>
              </div>

              <input
                type="range"
                min="-75"
                max="75"
                step="5"
                disabled={disabled}
                value={bin.servoTargetAngle}
                onChange={(event) => onChange(bin.id, Number(event.target.value))}
                aria-label={`Sudut armbot untuk ${bin.name}`}
                className="w-full h-2.5 rounded-lg appearance-none cursor-pointer accent-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ backgroundColor: `${bin.color}26` }}
              />

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  Kiri -75° · Kanan +75°
                </span>
                <button
                  type="button"
                  disabled={disabled || isDefault}
                  onClick={() => onReset(bin.id)}
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors',
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900',
                    'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
                    'disabled:opacity-40 disabled:cursor-not-allowed'
                  )}
                  title={`Kembalikan ke sudut bawaan (${defaultAngle}°)`}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Bawaan {defaultAngle > 0 ? '+' : ''}{defaultAngle}°</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
