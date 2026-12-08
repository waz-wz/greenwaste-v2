'use client';

import React from 'react';
import { useWaste } from '@/context/WasteContext';
import { PublicShell } from '@/components/PublicShell';
import { CameraFeed } from '@/components/CameraFeed';

export function LiveCamView() {
  const { currentDetection, isEmergencyStopped, conveyorSpeed, cameraSource, ipCamera } =
    useWaste();

  return (
    <PublicShell>
      <section className="max-w-4xl mx-auto space-y-4" aria-label="Pantauan Kamera Langsung">
        <div className="text-center sm:text-left space-y-1">
          <h2 className="text-[22px] sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight">
            Pantauan Kamera Langsung
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Lihat langsung proses mesin mengenali dan memilah sampah secara otomatis.
          </p>
        </div>

        <CameraFeed
          currentDetection={currentDetection}
          isEmergencyStopped={isEmergencyStopped}
          conveyorSpeed={conveyorSpeed}
          cameraSource={cameraSource}
          ipCamera={ipCamera}
          readOnly
        />
      </section>
    </PublicShell>
  );
}
