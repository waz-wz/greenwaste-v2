'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useWaste } from '@/context/WasteContext';
import { PublicShell } from '@/components/PublicShell';
import { CameraFeed } from '@/components/CameraFeed';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteCategory } from '@/types';

type HistoryStatus = 'SORTED' | 'PICKING' | 'REJECTED';

interface HistoryEntry {
  id: string;
  time: string;
  category: WasteCategory;
  confidence: number;
  status: HistoryStatus;
}

const DEMO_HISTORY: HistoryEntry[] = [
  { id: '#0182', time: '14:31:52', category: 'Plastik', confidence: 0.94, status: 'SORTED' },
  { id: '#0181', time: '14:31:49', category: 'Kertas', confidence: 0.81, status: 'PICKING' },
  { id: '#0180', time: '14:31:44', category: 'Kaca', confidence: 0.63, status: 'REJECTED' },
  { id: '#0179', time: '14:31:38', category: 'Kardus', confidence: 0.88, status: 'SORTED' },
];

const DEMO_CATEGORY_COUNTS: { id: WasteCategory; count: number }[] = [
  { id: 'Plastik', count: 68 },
  { id: 'Kertas', count: 52 },
  { id: 'Kardus', count: 34 },
  { id: 'Organik', count: 28 },
  { id: 'Kaca', count: 18 },
  { id: 'Logam', count: 14 },
];

const STATUS_BADGE: Record<HistoryStatus, string> = {
  SORTED: 'border-[#A7F3D0] bg-[#ECFDF5] text-gw-primary',
  PICKING: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]',
  REJECTED: 'border-[#E2E8F0] bg-[#F8FAFC] text-gw-body',
};

function formatConfidence(value: number): string {
  return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function LiveCamView() {
  const { currentDetection, isEmergencyStopped, conveyorSpeed, cameraSource, ipCamera, telemetry, bins, error } =
    useWaste();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isLive = Boolean(telemetry.isOnline) && !error;
  const cameraOnline = ipCamera.status === 'online' && Boolean(ipCamera.url);
  const clock = now
    ? now.toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '--:--:--';

  const statusRows = [
    {
      label: 'Kamera',
      value: cameraOnline ? 'Online' : isLive ? 'Siaga' : 'Pratinjau',
      tone: cameraOnline || !isLive ? 'ok' : 'warn',
    },
    {
      label: 'Stream',
      value: cameraOnline ? '1920×1080 · 30 FPS' : `1920×1080 · ${isLive ? telemetry.fps : 30} FPS`,
      tone: 'ok',
    },
    {
      label: 'AI Engine',
      value: isLive ? 'Active' : 'Active (demo)',
      tone: 'ok',
    },
    {
      label: 'Inference',
      value: `${isLive ? telemetry.latencyMs : 42} ms`,
      tone: 'ok',
    },
    {
      label: 'Frame drop (24 jam)',
      value: isLive ? '0' : '3',
      tone: isLive ? 'ok' : 'warn',
    },
  ];

  const categoryCounts = useMemo(() => {
    if (!isLive) return DEMO_CATEGORY_COUNTS;
    return [...bins]
      .map((bin) => ({ id: bin.id, count: bin.itemCount }))
      .sort((a, b) => b.count - a.count);
  }, [bins, isLive]);

  const liveBoxes = useMemo(() => {
    if (!currentDetection) return [];
    return [
      {
        key: currentDetection.id,
        label: `${currentDetection.category.toUpperCase()} ${formatConfidence(currentDetection.confidence / 100)}`,
        color: WASTE_CATEGORIES[currentDetection.category].color,
        box: currentDetection.bbox,
      },
    ];
  }, [currentDetection]);

  return (
    <PublicShell>
      <section aria-labelledby="livecam-title" className="mx-auto w-full max-w-[1120px] px-5 pb-10 pt-5 lg:px-6 lg:pt-10">
        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-semibold tracking-[1.6px] text-gw-primary">LIVE CAMERA &amp; AI VISION</p>
          <h1
            id="livecam-title"
            className="w-full max-w-[350px] text-[28px] font-semibold leading-[1.18] tracking-[-0.6px] text-gw-ink lg:max-w-none lg:text-[40px]"
          >
            Aliran kamera pemilahan
          </h1>
          <p className="w-full max-w-[350px] text-[12px] leading-[1.55] text-gw-soft lg:max-w-[560px] lg:text-[14px]">
            Pantau objek yang melintas di conveyor beserta hasil klasifikasi model.
          </p>

          <div className="flex flex-row flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-[24px] border border-gw-border bg-white px-3 py-1">
              <span
                className={
                  cameraOnline || isLive
                    ? 'h-[6px] w-[6px] rounded-full bg-[#059669]'
                    : 'h-[6px] w-[6px] rounded-full bg-[#D97706]'
                }
                aria-hidden="true"
              />
              <span className="text-[12px] font-semibold text-[#334155]">
                CAM-01 · {cameraOnline ? 'Online' : isLive ? 'Siaga' : 'Pratinjau'}
              </span>
            </span>
            <span className="inline-flex items-center rounded-[24px] border border-gw-border bg-[#F8FAF9] px-3 py-1">
              <span className="text-[12px] font-medium text-gw-muted">Publik · read-only</span>
            </span>
          </div>
        </div>

        {/* Viewport kamera */}
        <div className="mt-3 rounded-2xl bg-[#0B1120] p-3">
          <div className="relative h-[220px] w-full overflow-hidden rounded-lg bg-[#0F172A] lg:h-auto lg:aspect-[350/220]">
            {cameraOnline ? (
              <CameraFeed
                currentDetection={currentDetection}
                isEmergencyStopped={isEmergencyStopped}
                conveyorSpeed={conveyorSpeed}
                cameraSource={cameraSource}
                ipCamera={ipCamera}
                readOnly
              />
            ) : (
              <>
                <Image
                  src="/assets/figcraft/sorting-line.jpg"
                  alt="Aliran sampah di jalur conveyor"
                  fill
                  sizes="(min-width: 1024px) 700px, 350px"
                  className="object-cover"
                />

                {(liveBoxes.length > 0
                  ? liveBoxes
                  : [
                      {
                        key: 'demo-plastik',
                        label: 'PLASTIK 0,94',
                        color: '#F59E0B',
                        box: { x: 26, y: 38, width: 19, height: 37 },
                      },
                      {
                        key: 'demo-kertas',
                        label: 'KERTAS 0,81',
                        color: '#0EA5E9',
                        box: { x: 54, y: 47, width: 17, height: 30 },
                      },
                    ]
                ).map((item) => (
                  <div
                    key={item.key}
                    className="absolute rounded-lg border-2"
                    style={{
                      left: `${item.box.x}%`,
                      top: `${item.box.y}%`,
                      width: `${item.box.width}%`,
                      height: `${item.box.height}%`,
                      borderColor: item.color,
                    }}
                  >
                    <span
                      className="absolute -top-[22px] left-0 whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-bold text-[#0B1220]"
                      style={{ backgroundColor: item.color }}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </>
            )}

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-2">
              <span className="inline-flex items-center gap-2 rounded-[24px] bg-[rgba(11,17,32,0.80)] px-2 py-1">
                <span className="h-[6px] w-[6px] rounded-full bg-[#F87171]" aria-hidden="true" />
                <span className="text-[12px] font-bold text-[#F8FAFC]">LIVE · {clock}</span>
              </span>
              <span className="rounded-[24px] bg-[rgba(11,17,32,0.80)] px-2 py-1 text-[12px] font-medium text-[#E2E8F0]">
                1920×1080 · {isLive ? telemetry.fps : 30} FPS
              </span>
            </div>

            <div className="pointer-events-none absolute inset-x-2 bottom-4 flex items-center justify-between gap-2 rounded-lg bg-[rgba(11,17,32,0.85)] px-3 py-2">
              <span className="text-[12px] font-medium leading-4 text-[#CBD5E1]">
                Inference {isLive ? telemetry.latencyMs : 42} ms · {liveBoxes.length > 0 ? liveBoxes.length : 3} objek
              </span>
              <span className="text-[12px] font-semibold leading-4 text-[#34D399]">Prec. 0,91</span>
            </div>
          </div>
        </div>

        {/* Status kamera & AI */}
        <div className="mt-4 rounded-2xl border border-gw-border bg-white px-4 pb-2 pt-4">
          <h2 className="text-[16px] font-bold text-gw-ink">Status kamera &amp; AI</h2>
          <ul className="mt-1 flex flex-col">
            {statusRows.map((row) => (
              <li
                key={row.label}
                className="flex flex-row items-center justify-between border-b border-[#EEF2F0] py-2"
              >
                <span className="flex flex-row items-center gap-2">
                  <span
                    className={
                      row.tone === 'warn'
                        ? 'h-[6px] w-[6px] rounded-full bg-[#D97706]'
                        : 'h-[6px] w-[6px] rounded-full bg-[#059669]'
                    }
                    aria-hidden="true"
                  />
                  <span className="text-[12px] text-gw-body">{row.label}</span>
                </span>
                <span className="text-[12px] font-semibold text-gw-ink">{row.value}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Riwayat deteksi */}
        <div className="mt-4 rounded-2xl border border-gw-border bg-white p-4">
          <div className="flex flex-row items-center justify-between">
            <h2 className="text-[16px] font-bold text-gw-ink">Riwayat deteksi</h2>
            <span className="text-[12px] font-semibold text-gw-primary">Semua →</span>
          </div>
          <p className="mt-1 text-[12px] leading-[1.5] text-gw-muted">
            SORTED hanya setelah arm robot mengonfirmasi pengambilan.
          </p>

          <ul className="mt-3 flex flex-col gap-2">
            {DEMO_HISTORY.map((entry) => (
              <li key={entry.id} className="rounded-lg border border-gw-border bg-[#F8FAF9] p-3">
                <div className="flex flex-row items-center justify-between">
                  <span className="text-[12px] font-bold text-gw-ink">{entry.id}</span>
                  <span className="text-[12px] text-gw-muted">{entry.time}</span>
                </div>
                <div className="mt-2 flex flex-row items-center justify-between">
                  <span className="text-[12px] font-medium text-gw-body">
                    {entry.category} · conf {formatConfidence(entry.confidence)}
                  </span>
                  <span
                    className={`rounded-lg border px-2 py-1 text-[12px] font-bold tracking-[0.4px] ${STATUS_BADGE[entry.status]}`}
                  >
                    {entry.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Catatan + kategori */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-col gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3">
            <h2 className="text-[16px] font-bold text-[#92400E]">Deteksi ≠ pemilahan</h2>
            <p className="text-[12px] leading-[1.55] text-[#92400E]">
              Kotak pada video adalah hasil deteksi kamera. Keberhasilan pemilahan hanya dihitung setelah arm robot
              melaporkan objek masuk penampungan.
            </p>
          </div>

          <div className="rounded-2xl border border-gw-border bg-white p-4">
            <div className="flex flex-row items-center justify-between">
              <h2 className="text-[16px] font-bold text-gw-ink">Kategori terdeteksi</h2>
              <span className="text-[12px] text-gw-muted">Hari ini</span>
            </div>
            <ul className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-6">
              {categoryCounts.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-row items-center gap-2 rounded-lg border border-gw-border bg-[#F8FAF9] px-3 py-2"
                >
                  <span
                    className="h-[7px] w-[7px] shrink-0 rounded-full"
                    style={{ backgroundColor: WASTE_CATEGORIES[item.id].color }}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate text-[12px] font-medium text-[#334155]">
                    {WASTE_CATEGORIES[item.id].name}
                  </span>
                  <span className="text-[12px] font-bold text-gw-ink">{item.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
