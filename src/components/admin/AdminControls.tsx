'use client';

import React, { useState } from 'react';
import { Camera, Pause, Play, Radio, Video } from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { AdminShell } from '@/components/AdminShell';
import { ActuatorCard } from '@/components/ActuatorCard';
import { ManualOverrideControls } from '@/components/ManualOverrideControls';
import { BinCapacityCards } from '@/components/BinCapacityCards';
import { ConfirmModal } from '@/components/ConfirmModal';
import { ArmAngleControls } from '@/components/admin/ArmAngleControls';
import { IpCameraCard } from '@/components/admin/IpCameraCard';
import { CameraSource, WasteCategory } from '@/types';
import { cn } from '@/lib/utils';

const CAMERA_OPTIONS: {
  value: CameraSource;
  label: string;
  description: string;
  icon: typeof Camera;
}[] = [
  {
    value: 'simulation',
    label: 'Simulasi',
    description: 'Jalur virtual di backend, tanpa akses kamera.',
    icon: Video,
  },
  {
    value: 'webcam',
    label: 'Kamera Laptop',
    description: 'Frame webcam dikirim ke server untuk inference.',
    icon: Camera,
  },
  {
    value: 'ipcam',
    label: 'IP Camera',
    description: 'Stream kamera jaringan dibaca langsung oleh backend.',
    icon: Radio,
  },
];

export function AdminControls() {
  const {
    mode,
    isEmergencyStopped,
    isPaused,
    togglePause,
    setConveyorSpeed,
    cameraSource,
    setCameraSource,
    ipCamera,
    configureIpCamera,
    bins,
    emptyBin,
    setArmAngle,
    resetArmAngle,
    actuator,
    manualTriggerBin,
  } = useWaste();

  const [pendingEmptyBin, setPendingEmptyBin] = useState<WasteCategory | null>(null);

  return (
    <AdminShell>
      <section className="space-y-2" aria-label="Setting Mesin">
        <h2 className="text-[22px] sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight">
          Setting Mesin
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-400">
          Atur sumber kamera, kecepatan konveyor, sudut armbot, mode manual, dan kapasitas tong.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Camera source */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3 transition-colors">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Sumber Kamera</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pilih input yang dipakai mesin untuk mengenali sampah.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {CAMERA_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = cameraSource === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setCameraSource(option.value)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all',
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  <span
                    className={cn(
                      'p-1.5 rounded-lg shrink-0',
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {option.label}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Sumber kamera berlaku untuk seluruh dashboard, bukan hanya halaman ini.
          </p>
        </div>

        {/* Conveyor speed + actuator status */}
        <ActuatorCard
          actuator={actuator}
          isEmergencyStopped={isEmergencyStopped}
          onSpeedChange={setConveyorSpeed}
        />
      </div>

      {cameraSource === 'ipcam' && (
        <IpCameraCard
          source={cameraSource}
          ipCamera={ipCamera}
          onConfigure={configureIpCamera}
          onSelectSource={setCameraSource}
        />
      )}

      <ArmAngleControls
        bins={bins}
        onChange={setArmAngle}
        onReset={resetArmAngle}
        disabled={isEmergencyStopped}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="space-y-5">
          {/* Pause / resume simulation */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Jeda Simulasi</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isPaused ? 'Simulasi sedang dijeda.' : 'Simulasi berjalan normal.'}
              </p>
            </div>
            <button
              type="button"
              onClick={togglePause}
              disabled={isEmergencyStopped}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span>{isPaused ? 'Lanjutkan' : 'Jeda'}</span>
            </button>
          </div>

          <ManualOverrideControls
            mode={mode}
            isEmergencyStopped={isEmergencyStopped}
            onTriggerBin={manualTriggerBin}
            activeDivertingBin={actuator.activeTargetBin}
          />
        </div>

        <div className="space-y-2.5">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Kosongkan Tong Sampah
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Reset hitungan tong setelah petugas mengosongkannya.
            </p>
          </div>

          <BinCapacityCards
            bins={bins}
            readOnly={false}
            onEmptyBin={(category) => setPendingEmptyBin(category)}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={pendingEmptyBin !== null}
        title={`Kosongkan Tong ${pendingEmptyBin ?? ''}?`}
        subtitle="Reset Kapasitas Wadah"
        description={`Pastikan tong sampah ${pendingEmptyBin ?? ''} sudah benar-benar dikosongkan oleh petugas sebelum mereset hitungannya ke 0%.`}
        confirmLabel="Ya, Kosongkan"
        tone="warning"
        icon="trash"
        onClose={() => setPendingEmptyBin(null)}
        onConfirm={() => {
          if (pendingEmptyBin) {
            emptyBin(pendingEmptyBin);
          }
        }}
      />
    </AdminShell>
  );
}
