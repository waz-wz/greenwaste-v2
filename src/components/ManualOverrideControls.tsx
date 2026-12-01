'use client';

import React from 'react';
import { Hand, Lock } from 'lucide-react';
import { WasteCategory, SystemMode } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface ManualOverrideControlsProps {
  mode: SystemMode;
  isEmergencyStopped: boolean;
  onTriggerBin: (category: WasteCategory) => void;
  activeDivertingBin: WasteCategory | null;
}

const CATEGORIES: WasteCategory[] = [
  'Kaca',
  'Kardus',
  'Kertas',
  'Logam',
  'Organik',
  'Plastik',
];

export function ManualOverrideControls({
  mode,
  isEmergencyStopped,
  onTriggerBin,
  activeDivertingBin,
}: ManualOverrideControlsProps) {
  const isManual = mode === 'MANUAL';
  const isDisabled = !isManual || isEmergencyStopped;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400">
            <Hand className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Pilih Tong Secara Manual
          </h3>
        </div>

        <span
          className={cn(
            'text-xs font-semibold px-2.5 py-0.5 rounded-full border',
            isManual
              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30'
              : 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
          )}
        >
          {isManual ? 'Aktif' : 'Otomatis'}
        </span>
      </div>

      {/* Gentle Hint when in Auto mode */}
      {!isManual && (
        <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
          <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span>
            Saat ini mesin memilah otomatis. Pilih tombol <strong>Manual</strong> di atas jika ingin memilih tong sendiri.
          </span>
        </div>
      )}

      {/* 6 Big Friendly Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-3">
        {CATEGORIES.map((category) => {
          const meta = WASTE_CATEGORIES[category];
          const isActive = activeDivertingBin === category;

          return (
            <button
              key={category}
              type="button"
              disabled={isDisabled}
              onClick={() => onTriggerBin(category)}
              style={
                isManual && !isEmergencyStopped
                  ? {
                      borderColor: isActive ? meta.color : undefined,
                    }
                  : undefined
              }
              className={cn(
                'group flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-150',
                isDisabled
                  ? 'bg-slate-50 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60 opacity-50 cursor-not-allowed text-slate-400'
                  : 'bg-white dark:bg-slate-950/70 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] cursor-pointer shadow-sm',
                isActive && 'ring-2 ring-emerald-500/40'
              )}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105"
                style={{
                  backgroundColor: `${meta.color}20`,
                  color: meta.color,
                }}
              >
                <WasteIcon category={category} className="w-5 h-5" />
              </div>
              <span className="font-bold text-sm text-slate-800 dark:text-white">
                {meta.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
