'use client';

import React from 'react';
import { CheckCircle2, AlertOctagon, Gauge, Sliders } from 'lucide-react';
import { ActuatorInfo, WasteCategory } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface ActuatorCardProps {
  actuator: ActuatorInfo;
  isEmergencyStopped: boolean;
  onSpeedChange: (speed: number) => void;
}

const SPEED_PRESETS = [
  { label: 'Berhenti', value: 0 },
  { label: 'Pelan', value: 15 },
  { label: 'Sedang', value: 25 },
  { label: 'Cepat', value: 40 },
];

export function ActuatorCard({
  actuator,
  isEmergencyStopped,
  onSpeedChange,
}: ActuatorCardProps) {
  const isDiverting = actuator.state.startsWith('Diverting');
  const targetCategory: WasteCategory | null = actuator.activeTargetBin;
  const targetMeta = targetCategory ? WASTE_CATEGORIES[targetCategory] : null;

  const getFriendlyStatusText = () => {
    if (isEmergencyStopped) return 'Mesin Berhenti';
    if (isDiverting && targetCategory) return `Masuk ke Tong ${targetCategory}`;
    if (actuator.state === 'Idle') return 'Mode Manual';
    return 'Siap Memilah';
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3.5 transition-colors">
      {/* Header */}
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
          <Sliders className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Kontrol Jalur Sampah
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Atur kecepatan jalan mesin
          </p>
        </div>
      </div>

      {/* Fixed-Height Status Row (Never wraps or jumps) */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 min-h-[44px]">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
          Status Alat
        </span>

        {isEmergencyStopped ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30">
            <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
            <span>{getFriendlyStatusText()}</span>
          </span>
        ) : isDiverting && targetCategory && targetMeta ? (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap transition-colors',
              targetMeta.lightTextClass
            )}
            style={{
              backgroundColor: `${targetMeta.color}18`,
              borderColor: `${targetMeta.color}50`,
            }}
          >
            <WasteIcon category={targetCategory} className="w-3.5 h-3.5 shrink-0" />
            <span>{getFriendlyStatusText()}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{getFriendlyStatusText()}</span>
          </span>
        )}
      </div>

      {/* Speed Controller */}
      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
            <Gauge className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Kecepatan Mesin</span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 whitespace-nowrap">
            {isEmergencyStopped ? 0 : actuator.conveyorSpeed} cm/detik
          </span>
        </div>

        {/* Slider */}
        <input
          type="range"
          min="0"
          max="50"
          step="5"
          disabled={isEmergencyStopped}
          value={isEmergencyStopped ? 0 : actuator.conveyorSpeed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          aria-label="Kecepatan mesin pemilah"
          className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed"
        />

        {/* Friendly Speed Preset Buttons */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {SPEED_PRESETS.map((preset) => {
            const isSelected = actuator.conveyorSpeed === preset.value && !isEmergencyStopped;
            return (
              <button
                key={preset.value}
                type="button"
                disabled={isEmergencyStopped}
                onClick={() => onSpeedChange(preset.value)}
                className={cn(
                  'py-1.5 px-2 rounded-lg text-xs font-semibold transition-all border whitespace-nowrap disabled:opacity-40',
                  isSelected
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900'
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
