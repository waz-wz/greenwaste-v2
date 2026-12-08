'use client';

import React from 'react';
import { CheckCircle2, PowerOff } from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { PublicShell } from '@/components/PublicShell';
import { BinCapacityCards } from '@/components/BinCapacityCards';
import { TelemetrySummaryCard } from '@/components/TelemetrySummaryCard';

export function PublicDashboard() {
  const { isEmergencyStopped, telemetry, bins, error } = useWaste();

  return (
    <PublicShell>
      {error && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 px-4 py-3 text-sm font-medium text-amber-800 dark:text-amber-200">
          Data mesin belum tersambung ke server: {error}
        </div>
      )}
      {/* Bagian 1: Status Mesin (Read-Only, Kontras & Besar) */}
      <section aria-label="Status Mesin">
        {isEmergencyStopped ? (
          <div className="rounded-3xl bg-gradient-to-r from-slate-700 to-rose-700 dark:from-slate-800 dark:to-rose-900 text-white p-5 sm:p-7 shadow-md border border-rose-500/40 flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <PowerOff className="w-8 h-8 sm:w-9 sm:h-9 text-white" />
            </div>
            <div>
              <h2 className="text-[20px] sm:text-[28px] font-extrabold leading-tight tracking-tight">
                MESIN SEDANG MATI
              </h2>
              <p className="text-base text-rose-100 mt-1">
                Mesin sedang dihentikan sementara oleh pengurus. Mohon tunggu hingga aktif kembali.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-700 dark:to-teal-800 text-white p-5 sm:p-7 shadow-md border border-emerald-500/40 flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-8 h-8 sm:w-9 sm:h-9 text-white" />
            </div>
            <div>
              <h2 className="text-[20px] sm:text-[28px] font-extrabold leading-tight tracking-tight">
                MESIN AKTIF &amp; SIAP MEMILAH
              </h2>
              <p className="text-base text-emerald-50 mt-1">
                Silakan masukkan sampah ke jalur mesin, sampah akan dipilah otomatis.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Bagian 2: Kondisi 6 Tong Sampah (Read-Only, 2 kolom HP, 3 kolom Desktop) */}
      <section className="space-y-3.5" aria-label="Kondisi 6 Tong Sampah">
        <div>
          <h2 className="text-[20px] sm:text-2xl font-bold text-slate-900 dark:text-white">
            Kondisi 6 Tong Sampah
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Cek apakah tong masih muat atau sudah penuh sebelum membuang sampah.
          </p>
        </div>

        <BinCapacityCards bins={bins} readOnly />
      </section>

      {/* Bagian 3: Ringkasan Sederhana Hari Ini (2 Kartu Angka Besar) */}
      <section className="space-y-3.5" aria-label="Ringkasan Hari Ini">
        <div>
          <h2 className="text-[20px] sm:text-2xl font-bold text-slate-900 dark:text-white">
            Ringkasan Hari Ini
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Catatan jumlah sampah yang berhasil dipilah bersama warga hari ini.
          </p>
        </div>

        <TelemetrySummaryCard telemetry={telemetry} bins={bins} />
      </section>
    </PublicShell>
  );
}
