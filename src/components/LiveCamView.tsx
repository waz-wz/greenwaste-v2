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

interface DemoBox {
  category: WasteCategory;
  label: string;
  rect: { left: number; top: number; width: number; height: number };
  mobileRect: { left: number; top: number; width: number; height: number };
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

/** Bounding box demo pada viewport desktop 868×470 dan mobile 326×220. */
const DEMO_BOXES: DemoBox[] = [
  {
    category: 'Plastik',
    label: 'PLASTIK 0.94',
    rect: { left: 292, top: 236, width: 124, height: 156 },
    mobileRect: { left: 92, top: 84, width: 68, height: 82 },
  },
  {
    category: 'Kertas',
    label: 'KERTAS 0.81',
    rect: { left: 466, top: 292, width: 112, height: 124 },
    mobileRect: { left: 188, top: 104, width: 60, height: 66 },
  },
  {
    category: 'Kardus',
    label: 'KARDUS 0.88',
    rect: { left: 628, top: 322, width: 104, height: 104 },
    mobileRect: { left: 92, top: 84, width: 68, height: 82 },
  },
];

const STATUS_BADGE: Record<HistoryStatus, string> = {
  SORTED:
    'border-[#A7F3D0] bg-[#ECFDF5] text-gw-primary dark:border-[#065F46] dark:bg-gw-techIcon dark:text-[#34D399]',
  PICKING:
    'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300',
  REJECTED: 'border-[#E2E8F0] bg-[#F8FAFC] text-gw-body dark:border-gw-border dark:bg-gw-track dark:text-gw-body',
};

const STATUS_BADGE_TRACKING: Record<HistoryStatus, string> = {
  SORTED: 'tracking-[0.4px] lg:tracking-[0.6px]',
  PICKING: 'tracking-[0.4px] lg:tracking-[0.4px]',
  REJECTED: 'tracking-[0.4px] lg:tracking-[0.6px]',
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
  const fps = isLive ? telemetry.fps : 30;

  const statusRows = [
    { label: 'Kamera', value: cameraOnline ? 'Online' : isLive ? 'Siaga' : 'Pratinjau', tone: cameraOnline || !isLive ? 'ok' : 'warn' },
    { label: 'Stream', value: `1920×1080 · ${fps} FPS`, tone: 'ok' },
    { label: 'AI Engine', value: isLive ? 'Active' : 'Active (demo)', tone: 'ok' },
    { label: 'Inference', value: `${isLive ? telemetry.latencyMs : 42} ms`, tone: 'ok' },
    { label: 'Frame drop (24 jam)', value: isLive ? '0' : '3', tone: isLive ? 'ok' : 'warn' },
  ];

  const categoryCounts = useMemo(() => {
    if (!isLive) return DEMO_CATEGORY_COUNTS;
    return [...bins].map((bin) => ({ id: bin.id, count: bin.itemCount })).sort((a, b) => b.count - a.count);
  }, [bins, isLive]);

  const liveBox = useMemo(() => {
    if (!currentDetection) return null;
    return {
      category: currentDetection.category,
      label: `${currentDetection.category.toUpperCase()} ${formatConfidence(currentDetection.confidence / 100)}`,
      rect: currentDetection.bbox,
    };
  }, [currentDetection]);

  const demoBoxes = (view: 'desktop' | 'mobile') =>
    DEMO_BOXES.filter((box) => (view === 'mobile' ? box.category !== 'Kardus' : true));

  const sessionStats = [
    { label: 'OBJEK AKTIF', value: liveBox ? '1' : '3', note: 'di area kamera' },
    { label: 'CONFIDENCE', value: '0,91', note: 'rata-rata' },
    {
      label: 'FRAME DIPROSES',
      value: isLive ? new Intl.NumberFormat('id-ID').format(Math.round(fps * 416)) : '12.482',
      note: 'sejak 08:00',
    },
    { label: 'DITOLAK', value: '4', note: 'di bawah threshold' },
  ];

  const overlayCount = liveBox ? 1 : DEMO_BOXES.length;

  return (
    <PublicShell footer="compact" footerNote="© 2026 GreenWaste · Tahap development · pratinjau desain">
      <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-0 px-0 pb-0 pt-0 lg:gap-5 lg:px-12 lg:pb-[76px] lg:pt-7">
        {/* Page header */}
        <div className="flex w-full flex-col gap-2 px-5 pb-3 pt-5 lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:px-0 lg:pb-0 lg:pt-0">
          <div className="flex w-full flex-col gap-2 lg:max-w-[640px] lg:gap-1">
            <p className="text-[12px] font-semibold leading-4 tracking-[1.6px] text-gw-primary dark:text-[#34D399]">
              LIVE CAMERA &amp; AI VISION
            </p>
            <h1
              id="livecam-title"
              className="w-full max-w-[350px] text-[28px] font-semibold leading-[1.18] tracking-[-0.6px] text-gw-ink lg:max-w-none lg:leading-[38px] lg:tracking-[-0.5px]"
            >
              Aliran kamera pemilahan
            </h1>
            <p className="w-full max-w-[350px] text-[12px] leading-[19px] text-gw-soft lg:max-w-[620px] lg:text-[16px] lg:leading-[22px]">
              Pantau objek yang melintas di conveyor beserta hasil klasifikasi model.
            </p>
          </div>

          <div className="flex flex-row flex-wrap items-center gap-2 lg:gap-3">
            <span className="inline-flex items-center gap-2 rounded-[24px] border border-gw-border bg-gw-card px-3 py-1 lg:py-2">
              <span
                className={
                  cameraOnline || isLive
                    ? 'h-[6px] w-[6px] rounded-full bg-[#059669] lg:h-[7px] lg:w-[7px] lg:bg-[#047857]'
                    : 'h-[6px] w-[6px] rounded-full bg-[#D97706] lg:h-[7px] lg:w-[7px]'
                }
                aria-hidden="true"
              />
              <span className="text-[12px] font-semibold leading-4 text-gw-subtle">
                CAM-01 · {cameraOnline ? 'Online' : isLive ? 'Siaga' : 'Pratinjau'}
              </span>
            </span>
            <span className="inline-flex items-center rounded-[24px] border border-gw-border bg-gw-track px-3 py-1 lg:py-2">
              <span className="text-[12px] font-medium leading-4 text-gw-muted">
                <span className="lg:hidden">Publik · read-only</span>
                <span className="hidden lg:inline">Tampilan publik · read-only</span>
              </span>
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-0 px-0 lg:flex-row lg:items-start lg:gap-5">
          {/* Kolom kiri */}
          <div className="contents lg:flex lg:w-[900px] lg:shrink-0 lg:flex-col lg:gap-5">
            {/* Video */}
            <div className="order-1 mx-5 mb-4 flex flex-col gap-3 rounded-2xl bg-[#0B1120] p-3 dark:shadow-[0_10px_28px_rgba(0,0,0,0.55)] dark:ring-1 dark:ring-gw-border lg:mx-0 lg:mb-0 lg:w-full lg:p-4">
              <div className="relative h-[220px] w-full overflow-hidden rounded-lg bg-[#0F172A] lg:h-[470px] lg:rounded-xl">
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
                      sizes="(min-width: 1024px) 868px, 326px"
                      className="object-cover"
                    />

                    {/* Bounding box desktop (viewport 868×470) */}
                    <div className="absolute inset-0 hidden lg:block">
                      {liveBox ? (
                        <>
                          <div
                            className="absolute rounded-lg border-2"
                            style={{
                              left: liveBox.rect.x,
                              top: liveBox.rect.y,
                              width: liveBox.rect.width,
                              height: liveBox.rect.height,
                              borderColor: WASTE_CATEGORIES[liveBox.category].color,
                            }}
                          />
                          <span
                            className="absolute whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-bold leading-4 tracking-[0.3px] text-[#0B1220]"
                            style={{
                              left: liveBox.rect.x,
                              top: liveBox.rect.y - 24,
                              backgroundColor: WASTE_CATEGORIES[liveBox.category].color,
                            }}
                          >
                            {liveBox.label}
                          </span>
                        </>
                      ) : (
                        demoBoxes('desktop').map((box) => (
                          <React.Fragment key={`desktop-${box.category}`}>
                            <div
                              className="absolute rounded-lg border-2"
                              style={{
                                left: box.rect.left,
                                top: box.rect.top,
                                width: box.rect.width,
                                height: box.rect.height,
                                borderColor: WASTE_CATEGORIES[box.category].color,
                              }}
                            />
                            <span
                              className="absolute whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-bold leading-4 tracking-[0.3px] text-[#0B1220]"
                              style={{
                                left: box.rect.left,
                                top: box.rect.top - 24,
                                backgroundColor: WASTE_CATEGORIES[box.category].color,
                              }}
                            >
                              {box.label}
                            </span>
                          </React.Fragment>
                        ))
                      )}
                    </div>

                    {/* Bounding box mobile (viewport 326×220) */}
                    <div className="absolute inset-0 lg:hidden">
                      {liveBox ? (
                        <>
                          <div
                            className="absolute rounded-lg border-2"
                            style={{
                              left: liveBox.rect.x,
                              top: liveBox.rect.y,
                              width: liveBox.rect.width,
                              height: liveBox.rect.height,
                              borderColor: WASTE_CATEGORIES[liveBox.category].color,
                            }}
                          />
                          <span
                            className="absolute whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-bold leading-4 text-[#0B1220]"
                            style={{
                              left: liveBox.rect.x,
                              top: liveBox.rect.y - 22,
                              backgroundColor: WASTE_CATEGORIES[liveBox.category].color,
                            }}
                          >
                            {liveBox.label}
                          </span>
                        </>
                      ) : (
                        demoBoxes('mobile').map((box) => (
                          <React.Fragment key={`mobile-${box.category}`}>
                            <div
                              className="absolute rounded-lg border-2"
                              style={{
                                left: box.mobileRect.left,
                                top: box.mobileRect.top,
                                width: box.mobileRect.width,
                                height: box.mobileRect.height,
                                borderColor: WASTE_CATEGORIES[box.category].color,
                              }}
                            />
                            <span
                              className="absolute whitespace-nowrap rounded-lg px-2 py-1 text-[12px] font-bold leading-4 text-[#0B1220]"
                              style={{
                                left: box.mobileRect.left,
                                top: box.mobileRect.top - 22,
                                backgroundColor: WASTE_CATEGORIES[box.category].color,
                              }}
                            >
                              {box.label}
                            </span>
                          </React.Fragment>
                        ))
                      )}
                    </div>
                  </>
                )}

                {/* HUD */}
                <div className="pointer-events-none absolute inset-2 flex items-start justify-between gap-2 lg:inset-4">
                  <span className="inline-flex items-center gap-2.5 rounded-[24px] bg-[rgba(11,17,32,0.80)] px-3 py-1">
                    <span className="h-[6px] w-[6px] rounded-full bg-[#F87171]" aria-hidden="true" />
                    <span className="text-[12px] font-bold leading-4 tracking-[0.8px] text-[#F8FAFC]">
                      LIVE · {clock}
                    </span>
                  </span>
                  <span className="rounded-[24px] bg-[rgba(11,17,32,0.80)] px-3 py-1 text-[12px] font-medium leading-4 text-[#E2E8F0]">
                    1920×1080 · {fps} FPS
                  </span>
                </div>

                <div className="pointer-events-none absolute inset-x-2 bottom-4 flex items-center justify-between gap-2 rounded-lg bg-[rgba(11,17,32,0.85)] px-3 py-2 lg:inset-x-4 lg:bottom-6 lg:px-4">
                  <span className="text-[12px] font-medium leading-4 text-[#CBD5E1]">
                    Inference {isLive ? telemetry.latencyMs : 42} ms · {overlayCount} objek
                    <span className="hidden lg:inline"> aktif · Frame 12.482</span>
                  </span>
                  <span className="text-[12px] font-semibold leading-4 text-[#34D399]">
                    <span className="lg:hidden">Prec. 0,91</span>
                    <span className="hidden lg:inline">Precision 0,91</span>
                  </span>
                </div>
              </div>

              <div className="hidden w-full flex-row items-center justify-between gap-4 px-1 py-1 lg:flex">
                <p className="text-[12px] leading-4 text-[#75859C]">
                  Bounding box berasal dari pipeline deteksi kamera. Pratinjau desain — aliran aktual muncul saat
                  perangkat terhubung.
                </p>
                <p className="shrink-0 text-[12px] font-medium leading-4 text-[#75859C]">Terakhir diterima {clock}</p>
              </div>
            </div>

            {/* Riwayat deteksi */}
            <div className="order-3 mx-5 mb-4 flex flex-col gap-3 rounded-2xl border border-gw-border bg-gw-card p-4 lg:mx-0 lg:mb-0 lg:p-5 lg:border lg:border-solid lg:border-gw-border lg:bg-gw-card lg:p-5">
              <div className="flex flex-row items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">
                    <span className="lg:hidden">Riwayat deteksi</span>
                    <span className="hidden lg:inline">Riwayat deteksi terakhir</span>
                  </h2>
                  <p className="hidden text-[12px] leading-4 text-gw-muted lg:block">
                    Status pemilahan hanya SORTED setelah arm robot mengonfirmasi pengambilan.
                  </p>
                </div>
                <span className="text-[12px] font-semibold leading-4 text-gw-primary dark:text-emerald-400">
                  <span className="lg:hidden">Semua →</span>
                  <span className="hidden lg:inline">Semua riwayat →</span>
                </span>
              </div>
              <p className="text-[12px] leading-[18px] text-gw-muted lg:hidden">
                SORTED hanya setelah arm robot mengonfirmasi pengambilan.
              </p>

              {/* Daftar mobile */}
              <ul className="flex flex-col gap-3 lg:hidden">
                {DEMO_HISTORY.map((entry) => (
                  <li
                    key={`mobile-${entry.id}`}
                    className="flex flex-col gap-2 rounded-lg border border-gw-border bg-gw-track p-3"
                  >
                    <div className="flex flex-row items-center justify-between">
                      <span className="text-[12px] font-bold leading-4 text-gw-ink">{entry.id}</span>
                      <span className="text-[12px] leading-4 text-gw-muted">{entry.time}</span>
                    </div>
                    <div className="flex flex-row items-center justify-between">
                      <span className="text-[12px] font-medium leading-4 text-gw-body">
                        {WASTE_CATEGORIES[entry.category].name} · conf {formatConfidence(entry.confidence)}
                      </span>
                      <span
                        className={`rounded-lg border px-2 py-1 text-[12px] font-bold leading-4 ${STATUS_BADGE_TRACKING[entry.status]} ${STATUS_BADGE[entry.status]}`}
                      >
                        {entry.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Tabel desktop */}
              <div className="hidden lg:flex lg:flex-col lg:gap-3">
                <div className="flex flex-row items-center gap-3 rounded-lg border border-gw-border bg-gw-track px-4 py-2">
                  <span className="w-16 text-[12px] font-semibold leading-4 tracking-[1.1px] text-gw-muted">OBJEK</span>
                  <span className="w-[150px] text-[12px] font-semibold leading-4 tracking-[1.1px] text-gw-muted">
                    KATEGORI
                  </span>
                  <span className="w-[110px] text-[12px] font-semibold leading-4 tracking-[1.1px] text-gw-muted">
                    CONFIDENCE
                  </span>
                  <span className="w-[150px] text-[12px] font-semibold leading-4 tracking-[1.1px] text-gw-muted">
                    STATUS PEMILAHAN
                  </span>
                  <span className="text-[12px] font-semibold leading-4 tracking-[1.1px] text-gw-muted">WAKTU</span>
                </div>
                <div className="flex flex-col">
                  {DEMO_HISTORY.map((entry) => (
                    <div
                      key={`table-${entry.id}`}
                      className="flex flex-row items-center gap-3 border-b border-gw-line px-4 py-3 last:border-b-0"
                    >
                      <span className="w-16 text-[12px] font-semibold leading-4 text-gw-subtle">{entry.id}</span>
                      <span className="w-[150px] text-[12px] font-medium leading-4 text-gw-ink">
                        {WASTE_CATEGORIES[entry.category].name}
                      </span>
                      <span className="w-[110px] text-[12px] font-medium leading-4 text-gw-body">
                        {formatConfidence(entry.confidence)}
                      </span>
                      <span className="flex w-[150px]">
                        <span
                          className={`inline-flex rounded-lg border px-2 py-1 text-[12px] font-bold leading-4 ${STATUS_BADGE_TRACKING[entry.status]} ${STATUS_BADGE[entry.status]}`}
                        >
                          {entry.status}
                        </span>
                      </span>
                      <span className="text-[12px] leading-4 text-gw-muted">{entry.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Kolom kanan */}
          <div className="contents lg:flex lg:w-[424px] lg:shrink-0 lg:flex-col lg:gap-4">
            {/* Status kamera & AI */}
            <div className="order-2 mx-5 mb-4 flex flex-col rounded-2xl border border-gw-border bg-gw-card px-4 pb-2 pt-4 lg:mx-0 lg:mb-0 lg:order-2 lg:gap-1 lg:p-5 lg:pb-3">
              <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Status kamera &amp; AI</h2>
              <ul className="flex flex-col lg:gap-1">
                {statusRows.map((row) => (
                  <li
                    key={row.label}
                    className="flex flex-row items-center justify-between border-b border-gw-line py-2 leading-4"
                  >
                    <span className="flex flex-row items-center gap-2">
                      <span
                        className={
                          row.tone === 'warn'
                            ? 'h-[6px] w-[6px] rounded-full bg-[#D97706]'
                            : 'h-[6px] w-[6px] rounded-full bg-[#059669] lg:bg-[#047857]'
                        }
                        aria-hidden="true"
                      />
                      <span className="text-[12px] leading-4 text-gw-body">{row.label}</span>
                    </span>
                    <span className="text-[12px] font-semibold leading-4 text-gw-ink">{row.value}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sesi berjalan */}
            <div className="order-4 mx-5 hidden flex-col gap-3 rounded-2xl border border-gw-border bg-gw-card p-5 lg:order-3 lg:mx-0 lg:flex">
              <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Sesi berjalan</h2>
              <div className="grid grid-cols-2 gap-[10px]">
                {sessionStats.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1 rounded-xl border border-gw-border bg-gw-track px-4 py-3">
                    <p className="text-[12px] font-semibold leading-4 tracking-[1px] text-gw-muted">{stat.label}</p>
                    <p className="text-[20px] font-semibold leading-[27px] text-gw-ink">{stat.value}</p>
                    <p className="text-[12px] leading-4 text-gw-muted">{stat.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Catatan deteksi ≠ pemilahan */}
            <div className="order-4 mx-5 mb-3 flex flex-col gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 dark:border-amber-800 dark:bg-amber-950 lg:order-4 lg:mx-0 lg:mb-0 lg:rounded-2xl lg:px-5 lg:py-4">
              <h2 className="text-[16px] font-bold leading-[22px] text-[#92400E] dark:text-amber-300">Deteksi ≠ pemilahan</h2>
              <p className="text-[12px] leading-[19px] text-[#92400E] dark:text-amber-300 lg:leading-[19px]">
                Kotak pada video adalah hasil deteksi kamera. Keberhasilan pemilahan hanya dihitung setelah arm robot
                melaporkan objek masuk penampungan.
              </p>
            </div>

            {/* Kategori terdeteksi */}
            <div className="order-5 mx-5 mb-5 flex flex-col gap-2 rounded-2xl border border-gw-border bg-gw-card p-4 lg:order-5 lg:mx-0 lg:mb-0 lg:gap-3 lg:p-5">
              <div className="flex flex-row items-center justify-between">
                <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Kategori terdeteksi</h2>
                <span className="text-[12px] leading-4 text-gw-muted">Hari ini</span>
              </div>
              <ul className="grid grid-cols-2 gap-2 lg:flex lg:flex-col lg:gap-3">
                {categoryCounts.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-row items-center gap-2 rounded-lg border border-gw-border bg-gw-track px-3 py-2 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0"
                  >
                    <span
                      className="h-[7px] w-[7px] shrink-0 rounded-full"
                      style={{ backgroundColor: WASTE_CATEGORIES[item.id].color }}
                      aria-hidden="true"
                    />
                    <span className="flex-1 truncate text-[12px] font-medium leading-4 text-gw-subtle lg:w-[84px] lg:flex-none">
                      {WASTE_CATEGORIES[item.id].name}
                    </span>
                    <span className="text-[12px] font-bold leading-4 text-gw-ink lg:font-semibold lg:text-gw-muted">
                      {item.count}
                      <span className="hidden lg:inline"> objek</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
