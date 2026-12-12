'use client';

import React from 'react';
import { Gauge, Recycle, Activity } from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { AdminShell } from '@/components/AdminShell';
import { TelemetrySummaryCard } from '@/components/TelemetrySummaryCard';
import { BinCapacityCards } from '@/components/BinCapacityCards';
import { cn } from '@/lib/utils';

export function AdminOverview() {
  const { telemetry, bins, actuator, currentDetection, isEmergencyStopped } = useWaste();

  const machineStatus = isEmergencyStopped
    ? 'Mesin Berhenti Darurat'
    : actuator.state.startsWith('Diverting')
    ? actuator.state
    : 'Mesin Siap Memilah';

  return (
    <AdminShell>
      <section className="space-y-2" aria-label="Ringkasan Dashboard Admin">
        <h2 className="text-[22px] sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight">
          Dashboard Pengurus
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-400">
          Ringkasan kondisi mesin, isi tong, dan aktivitas pemilahan hari ini.
        </p>
      </section>

      {/* Status strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Status Mesin</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {machineStatus}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Gauge className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Kecepatan Konveyor</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {isEmergencyStopped ? 0 : actuator.conveyorSpeed} cm/s
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Recycle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Deteksi Terakhir</p>
            <p className={cn('text-sm font-bold truncate', 'text-slate-900 dark:text-white')}>
              {currentDetection
                ? `${currentDetection.category} • ${currentDetection.confidence}%`
                : 'Belum ada'}
            </p>
          </div>
        </div>
      </div>

      <TelemetrySummaryCard telemetry={telemetry} bins={bins} />

      <section className="space-y-2.5" aria-label="Isi Tong Saat Ini">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Isi Tong Sampah Saat Ini
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Pantauan kapasitas 6 tong. Buka menu Setting untuk mengosongkan tong.
          </p>
        </div>
        <BinCapacityCards bins={bins} readOnly />
      </section>
    </AdminShell>
  );
}
