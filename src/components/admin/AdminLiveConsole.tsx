'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Gauge,
  Pause,
  Play,
  Settings2,
} from 'lucide-react';
import { useWaste } from '@/context/WasteContext';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteCategory } from '@/types';
import { WasteIcon } from '@/components/WasteIcon';
import { ConsoleCameraViewport } from '@/components/admin/ConsoleCameraViewport';
import { ConsoleSourcePanel } from '@/components/admin/ConsoleSourcePanel';
import { cn } from '@/lib/utils';

const CATEGORY_KEYS: WasteCategory[] = [
  'Kaca',
  'Kardus',
  'Kertas',
  'Logam',
  'Organik',
  'Plastik',
];

interface BeltItemView {
  category: WasteCategory;
  itemName: string;
  confidence: number;
  timestamp: string;
}

/**
 * Konsol operator V1 untuk live monitor admin. Tampilan dan alur layout
 * mengikuti V1, tetapi seluruh state mesin berasal dari WasteContext/backend.
 */
export function AdminLiveConsole() {
  const {
    mode,
    toggleMode,
    isEmergencyStopped,
    isPaused,
    togglePause,
    conveyorSpeed,
    setConveyorSpeed,
    telemetry,
    bins,
    actuator,
    currentDetection,
    cameraSource,
    setCameraSource,
    ipCamera,
    configureIpCamera,
  } = useWaste();

  const [focus, setFocus] = useState<WasteCategory | null>(null);
  const [isSourcePanelOpen, setIsSourcePanelOpen] = useState(false);
  const [isMirrorEnabled, setIsMirrorEnabled] = useState(true);

  const effectiveSpeed = isEmergencyStopped ? 0 : conveyorSpeed;
  const isRunning = effectiveSpeed > 0 && !isPaused && !isEmergencyStopped;

  const beltItem: BeltItemView | null = focus
    ? {
        category: focus,
        itemName: WASTE_CATEGORIES[focus].sampleItems[0].name,
        confidence: 100,
        timestamp: '—',
      }
    : currentDetection
      ? {
          category: currentDetection.category,
          itemName: currentDetection.itemName,
          confidence: currentDetection.confidence,
          timestamp: currentDetection.timestamp,
        }
      : null;

  const itemMeta = beltItem ? WASTE_CATEGORIES[beltItem.category] : null;

  // Hitungan objek per kelas diturunkan dari isi tiap tong: satu tong = satu kelas.
  const classCounts = useMemo(
    () =>
      CATEGORY_KEYS.map((key) => {
        const bin = bins.find((entry) => entry.id === key);
        return { key, count: bin?.itemCount ?? 0 };
      }),
    [bins]
  );

  const totalDetected = classCounts.reduce((sum, entry) => sum + entry.count, 0);
  const maxClassCount = Math.max(1, ...classCounts.map((entry) => entry.count));

  const statusLabel = isEmergencyStopped
    ? 'BERHENTI DARURAT'
    : isPaused
      ? 'DIJEDA'
      : effectiveSpeed <= 0
        ? 'BELT BERHENTI'
        : 'BERJALAN';

  const statusTone = isEmergencyStopped
    ? 'text-rose-400 border-rose-500/40 bg-rose-500/10'
    : isRunning
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
      : 'text-amber-400 border-amber-500/40 bg-amber-500/10';

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#080c11] text-slate-200">
      <header className="shrink-0 border-b border-[#16202b] bg-[#080c11]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Activity className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-cyan-500/80">
                Conveyor Control
              </p>
              <h1 className="text-xs font-bold tracking-wide text-white sm:text-sm">
                Operator Console <span className="text-cyan-500/70">V1</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-bold tracking-wider',
                statusTone
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {statusLabel}
            </span>

            <button
              type="button"
              onClick={toggleMode}
              className="rounded-md border border-[#22303d] bg-[#0e151d] px-2 py-1 text-[10px] font-bold tracking-wider text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
            >
              {mode}
            </button>

            <button
              type="button"
              onClick={togglePause}
              disabled={isEmergencyStopped}
              aria-label={isPaused ? 'Lanjutkan belt' : 'Jeda belt'}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#22303d] bg-[#0e151d] px-2 py-1 text-[10px] font-bold tracking-wider text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              {isPaused ? 'LANJUT' : 'JEDA'}
            </button>

            <button
              type="button"
              onClick={() => setIsSourcePanelOpen(true)}
              aria-label="Pengaturan sumber kamera"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#22303d] bg-[#0e151d] px-2 py-1 text-[10px] font-bold tracking-wider text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-300"
            >
              <Settings2 className="h-3 w-3" />
              SUMBER
            </button>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 gap-3 overflow-hidden px-3 py-3 sm:px-4">
        {/* Kamera mengisi sisa ruang */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <ConsoleCameraViewport
            currentDetection={focus ? null : currentDetection}
            isEmergencyStopped={isEmergencyStopped}
            cameraSource={cameraSource}
            ipCamera={ipCamera}
            divertTarget={actuator.activeTargetBin}
            isMirrorEnabled={isMirrorEnabled}
            onToggleMirror={() => setIsMirrorEnabled((value) => !value)}
            className="min-h-0 flex-1"
          />
        </div>

        {/* Kolom kanan: item aktif + hitungan per kelas */}
        <aside className="flex w-full max-w-[19rem] shrink-0 flex-col gap-3 overflow-hidden max-lg:hidden min-[1100px]:max-w-[21rem]">
          {/* Item aktif */}
          <section className="shrink-0 rounded-xl border border-[#16202b] bg-[#0b1219] p-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Item Aktif
            </p>

            {beltItem && itemMeta ? (
              <div className="mt-2.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                    style={{
                      borderColor: `${itemMeta.color}60`,
                      backgroundColor: `${itemMeta.color}1a`,
                      color: itemMeta.color,
                    }}
                  >
                    <WasteIcon category={beltItem.category} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">
                      {beltItem.itemName}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {beltItem.category} · {beltItem.timestamp}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>Keyakinan</span>
                    <span className="font-bold text-slate-300">
                      {beltItem.confidence}%
                    </span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#16202b]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${beltItem.confidence}%`,
                        backgroundColor: itemMeta.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">Menunggu item…</p>
            )}
          </section>

          {/* Hitungan objek per kelas */}
          <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#16202b] bg-[#0b1219] p-3">
            <div className="flex shrink-0 items-baseline justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Objek Terdeteksi
              </p>
              <span className="font-mono text-sm font-bold text-white">
                {totalDetected}
              </span>
            </div>

            <ul className="mt-2 min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
              {classCounts.map((entry) => {
                const meta = WASTE_CATEGORIES[entry.key];
                const isActive = actuator.activeTargetBin === entry.key;
                return (
                  <li
                    key={entry.key}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors',
                      isActive && 'bg-white/5'
                    )}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded"
                      style={{
                        backgroundColor: `${meta.color}1a`,
                        color: meta.color,
                      }}
                    >
                      <WasteIcon category={entry.key} className="h-3 w-3" />
                    </span>
                    <span className="w-14 shrink-0 truncate text-[10px] font-semibold text-slate-400">
                      {entry.key}
                    </span>
                    <div className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-[#16202b]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(entry.count / maxClassCount) * 100}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                    <span className="w-9 shrink-0 text-right font-mono text-[11px] font-bold text-white">
                      {entry.count}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Kontrol kecepatan */}
          <section className="shrink-0 rounded-xl border border-[#16202b] bg-[#0b1219] p-3">
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="h-3 w-3" /> Kecepatan belt
              </span>
              <span className="font-mono font-bold text-slate-300">
                {effectiveSpeed} cm/s
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              disabled={isEmergencyStopped}
              value={effectiveSpeed}
              onChange={(event) => setConveyorSpeed(Number(event.target.value))}
              aria-label="Kecepatan belt"
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#16202b] accent-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
            />
          </section>
        </aside>
      </main>

      {/* Baris bawah ringkas: angka + pemilih kategori */}
      <footer className="shrink-0 border-t border-[#16202b] bg-[#080c11] px-3 pb-[4.5rem] pt-2 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <FooterStat label="KECEPATAN" value={`${effectiveSpeed}`} unit="cm/s" />
            <FooterStat label="SERVO" value={`${actuator.servoAngle}`} unit="°" />
            <FooterStat label="SIKLUS" value={`${actuator.cycleCount}`} unit="" />
            <FooterStat
              label="TOTAL"
              value={`${telemetry.totalSortedToday}`}
              unit=""
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setFocus(null)}
              className={cn(
                'rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors',
                focus === null
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                  : 'border-[#22303d] bg-[#0e151d] text-slate-400 hover:text-slate-200'
              )}
            >
              Semua
            </button>
            {CATEGORY_KEYS.map((key) => {
              const meta = WASTE_CATEGORIES[key];
              const isActive = focus === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFocus(isActive ? null : key)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition-colors',
                    isActive
                      ? 'text-white'
                      : 'border-[#22303d] bg-[#0e151d] text-slate-400 hover:text-slate-200'
                  )}
                  style={
                    isActive
                      ? {
                          borderColor: `${meta.color}80`,
                          backgroundColor: `${meta.color}22`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  {key}
                </button>
              );
            })}
          </div>
        </div>

        {isEmergencyStopped && (
          <div className="mt-1.5 flex items-center gap-2 rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300">
            <AlertOctagon className="h-3.5 w-3.5 shrink-0" />
            Berhenti darurat aktif. Aktuator dan belt terkunci.
          </div>
        )}
      </footer>

      <ConsoleSourcePanel
        isOpen={isSourcePanelOpen}
        onClose={() => setIsSourcePanelOpen(false)}
        cameraSource={cameraSource}
        onSelectSource={setCameraSource}
        ipCamera={ipCamera}
        onConfigureIpCamera={configureIpCamera}
        isMirrorEnabled={isMirrorEnabled}
        onToggleMirror={() => setIsMirrorEnabled((value) => !value)}
      />
    </div>
  );
}

function FooterStat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="flex items-baseline gap-1 rounded-md border border-[#16202b] bg-[#0b1219] px-2 py-1">
      <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-600">
        {label}
      </span>
      <span className="font-mono text-xs font-bold text-white">{value}</span>
      {unit && <span className="text-[9px] text-slate-600">{unit}</span>}
    </div>
  );
}
