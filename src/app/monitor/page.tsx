'use client';

import React, { useState, useEffect } from 'react';
import { useWasteSimulation } from '@/hooks/useWasteSimulation';
import { Navbar } from '@/components/Navbar';
import { CameraFeed } from '@/components/CameraFeed';
import { ActuatorCard } from '@/components/ActuatorCard';
import { ManualOverrideControls } from '@/components/ManualOverrideControls';
import { BinCapacityCards } from '@/components/BinCapacityCards';
import { TelemetrySummaryCard } from '@/components/TelemetrySummaryCard';
import { CompositionCharts } from '@/components/CompositionCharts';
import { EmergencyModal } from '@/components/EmergencyModal';
import { FloatingMenu } from '@/components/monitor/FloatingMenu';

export default function DashboardPage() {
  const {
    mode,
    toggleMode,
    isEmergencyStopped,
    triggerEmergencyStop,
    resetEmergencyStop,
    isPaused,
    togglePause,
    conveyorSpeed,
    setConveyorSpeed,
    telemetry,
    bins,
    emptyBin,
    actuator,
    currentDetection,
    manualTriggerBin,
  } = useWasteSimulation();

  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isDark, setIsDark] = useState(false); // Default White Mode

  useEffect(() => {
    const savedTheme = localStorage.getItem('greenwaste-theme');
    const shouldBeDark = savedTheme === 'dark';
    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle('dark', shouldBeDark);
  }, []);

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('greenwaste-theme', next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f7f6] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* 1. Header / Navbar */}
      <Navbar
        mode={mode}
        onToggleMode={toggleMode}
        isEmergencyStopped={isEmergencyStopped}
        onEmergencyStop={() => setIsEmergencyModalOpen(true)}
        onResetEmergency={resetEmergencyStop}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Panel Kiri: Kamera & Kontrol (5 Kolom) */}
          <div className="lg:col-span-5 space-y-5">
            <CameraFeed
              currentDetection={currentDetection}
              isEmergencyStopped={isEmergencyStopped}
              conveyorSpeed={conveyorSpeed}
              isPaused={isPaused}
              onTogglePause={togglePause}
            />

            <ActuatorCard
              actuator={actuator}
              isEmergencyStopped={isEmergencyStopped}
              onSpeedChange={setConveyorSpeed}
            />

            <ManualOverrideControls
              mode={mode}
              isEmergencyStopped={isEmergencyStopped}
              onTriggerBin={manualTriggerBin}
              activeDivertingBin={actuator.activeTargetBin}
            />
          </div>

          {/* Panel Kanan: Ringkasan, Isi Tong & Grafik (7 Kolom) */}
          <div className="lg:col-span-7 space-y-5">
            <TelemetrySummaryCard telemetry={telemetry} bins={bins} />

            {/* 6 Kartu Isi Tong Sampah */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Isi Tong Sampah
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pantau kepenuhan 6 wadah pemilahan
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Aman
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Hampir Penuh
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Penuh
                  </span>
                </div>
              </div>

              <BinCapacityCards bins={bins} onEmptyBin={emptyBin} />
            </div>

            {/* Grafik Komposisi Sampah */}
            <CompositionCharts bins={bins} isDark={isDark} />
          </div>
        </div>
      </main>

      {/* Konfirmasi Matikan Mesin */}
      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        onConfirmStop={triggerEmergencyStop}
      />

      {/* Footer Sederhana */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
        GreenWaste • Pemilah Sampah Pintar untuk Desa Bersih
      </footer>

      <FloatingMenu theme={isDark ? 'dark' : 'light'} />
    </div>
  );
}
