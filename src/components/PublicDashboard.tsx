'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useWaste } from '@/context/WasteContext';
import { PublicShell } from '@/components/PublicShell';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { BinStatus, WasteCategory } from '@/types';

interface DemoCategory {
  id: WasteCategory;
  percent: number;
  items: number;
  capacity: number;
}

const DEMO = {
  detected: 1284,
  sorted: 1106,
  failed: 42,
  rejected: 4,
  successRate: 86.2,
  flow: [
    { label: 'DETECTED', value: 1284 },
    { label: 'CLASSIFIED', value: 1241 },
    { label: 'QUEUED', value: 1198 },
    { label: 'PICKING', value: 1152 },
    { label: 'SORTED', value: 1106 },
  ],
  distribution: [
    { id: 'Kertas', percent: 24, items: 302, capacity: 64 },
    { id: 'Plastik', percent: 22, items: 388, capacity: 78 },
    { id: 'Organik', percent: 19, items: 244, capacity: 52 },
    { id: 'Kardus', percent: 15, items: 193, capacity: 41 },
    { id: 'Kaca', percent: 11, items: 141, capacity: 33 },
    { id: 'Logam', percent: 9, items: 116, capacity: 27 },
  ] as DemoCategory[],
  activities: [
    { time: '14:31:52', tone: 'ok', text: 'Plastik dipilah · Bin 02' },
    { time: '14:31:40', tone: 'bad', text: 'Objek ditolak · confidence 0,41' },
    { time: '14:29:10', tone: 'warn', text: 'Kamera kehilangan 3 frame' },
    { time: '14:28:02', tone: 'ok', text: 'Logam dipilah · Bin 04' },
  ],
};

const TONE_DOT: Record<string, string> = {
  ok: 'bg-[#047857]',
  warn: 'bg-[#F59E0B]',
  bad: 'bg-[#DC2626]',
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(value)));
}

function formatDecimal(value: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(value);
}

export function PublicDashboard() {
  const { telemetry, bins, actuator, ipCamera, isEmergencyStopped, error } = useWaste();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isLive = Boolean(telemetry.isOnline) && !error;
  const clock = now
    ? now.toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '--:--:--';

  const totalItems = bins.reduce((sum, bin) => sum + bin.itemCount, 0);

  const distribution = useMemo(() => {
    if (!isLive || totalItems === 0) return DEMO.distribution;
    return bins
      .map((bin) => ({
        id: bin.id,
        percent: totalItems > 0 ? Math.round((bin.itemCount / totalItems) * 100) : 0,
        items: bin.itemCount,
        capacity: Math.round(bin.capacityPercent),
      }))
      .sort((a, b) => b.percent - a.percent);
  }, [bins, isLive, totalItems]);

  const capacityBins: BinStatus[] = isLive ? bins : [];

  const capacityList = useMemo(() => [...distribution].sort((a, b) => b.capacity - a.capacity), [distribution]);

  const detected = isLive ? totalItems : DEMO.detected;
  const sorted = isLive ? telemetry.totalSortedToday : DEMO.sorted;
  const failed = isLive ? Math.max(0, detected - sorted) : DEMO.failed;
  const rate = detected > 0 ? (sorted / detected) * 100 : 0;
  const successRate = isLive ? rate : DEMO.successRate;

  const flow = isLive
    ? DEMO.flow.map((step, index) => ({
        label: step.label,
        value:
          index === 4
            ? sorted
            : index === 0
              ? detected
              : Math.max(sorted, Math.round(detected - ((detected - sorted) * index) / 4)),
      }))
    : DEMO.flow;

  const activities = DEMO.activities;

  const conveyorRunning = !isEmergencyStopped && !telemetry.isEmergencyStopped;
  const cameraOnline = isLive && ipCamera.status !== 'error';
  const aiOnline = isLive && telemetry.isOnline;

  const devices = [
    {
      label: 'Conveyor',
      value: conveyorRunning ? (actuator.conveyorSpeed > 0 ? 'Running' : 'Standby') : 'Stopped',
      detail: `${formatDecimal(actuator.conveyorSpeed || (isLive ? 0 : 24))} cm/s`,
      tone: conveyorRunning ? 'ok' : 'bad',
    },
    {
      label: 'Kamera',
      value: cameraOnline || !isLive ? 'Online' : 'Offline',
      detail: `CAM-01 · ${isLive ? telemetry.fps : 30} fps`,
      tone: cameraOnline || !isLive ? 'ok' : 'bad',
    },
    {
      label: 'AI Engine',
      value: aiOnline || !isLive ? 'Active' : 'Idle',
      detail: `Latensi ${isLive ? telemetry.latencyMs : 42} ms`,
      tone: aiOnline || !isLive ? 'ok' : 'warn',
    },
    {
      label: 'Arm Robot',
      value: isLive ? actuator.state : 'Picking',
      detail: isLive ? `Siklus ${formatNumber(actuator.cycleCount)}` : 'Siklus 1,8 s',
      tone: 'warn',
    },
    {
      label: 'IoT Controller',
      value: 'Connected',
      detail: 'Heartbeat 3 s',
      tone: 'ok',
    },
  ];

  const kpiCards = [
    { label: 'OBJEK TERDETEKSI', value: formatNumber(detected), unit: 'objek', note: 'Kamera · hari ini', tone: 'text-gw-ink', noteWidth: 'max-w-[92px]' },
    { label: 'BERHASIL DIPILAH', value: formatNumber(sorted), unit: 'objek', note: 'Konfirmasi arm robot', tone: 'text-gw-primary dark:text-[#34D399]', noteWidth: 'max-w-[110px]' },
    { label: 'GAGAL DIPILAH', value: formatNumber(failed), unit: 'objek', note: 'Termasuk objek jatuh', tone: 'text-[#B91C1C] dark:text-rose-300', noteWidth: 'max-w-[140px]' },
    {
      label: 'SORTING SUCCESS RATE',
      value: formatDecimal(successRate),
      unit: '%',
      note: `${formatNumber(sorted)} dari ${formatNumber(detected)} percobaan`,
      tone: 'text-gw-ink',
      noteWidth: 'max-w-[151px]',
    },
  ];

  return (
    <PublicShell footer="compact">
      <section className="mx-auto flex w-full max-w-[1440px] flex-col gap-0 px-0 pb-0 pt-0 lg:gap-5 lg:px-12 lg:pb-[76px] lg:pt-7">
        <div className="flex w-full flex-col gap-2 px-5 pb-4 pt-5 lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:px-0 lg:pb-0 lg:pt-0">
          <div className="flex w-full flex-col gap-2 lg:max-w-[640px] lg:gap-1">
            <p className="text-[12px] font-semibold leading-4 tracking-[1.6px] text-gw-primary dark:text-[#34D399]">DASHBOARD PUBLIK</p>
            <h1
              id="dashboard-title"
              className="w-full max-w-[350px] text-[28px] font-semibold leading-[1.18] tracking-[-0.6px] text-gw-ink lg:max-w-none lg:leading-[38px] lg:tracking-[-0.5px]"
            >
              Monitoring Pemilahan Sampah
            </h1>
            <p className="w-full max-w-[350px] text-[12px] leading-[19px] text-gw-soft lg:max-w-[620px] lg:text-[16px] lg:leading-[22px]">
              <span className="lg:hidden">Ringkasan operasional fasilitas pemilahan di TPA. Data diperbarui otomatis.</span>
              <span className="hidden lg:inline">
                Ringkasan operasional fasilitas pemilahan di TPA data diperbarui otomatis.
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:gap-3">
            <span
              className={
                isLive
                  ? 'inline-flex items-center gap-2 rounded-[24px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 dark:border-[#065F46] dark:bg-gw-techIcon lg:py-2'
                  : 'inline-flex items-center gap-2 rounded-[24px] border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 dark:border-amber-800 dark:bg-amber-950 lg:py-2'
              }
            >
              <span
                className={isLive ? 'h-[6px] w-[6px] rounded-full bg-[#059669] dark:bg-[#34D399]' : 'h-[6px] w-[6px] rounded-full bg-[#D97706] dark:bg-amber-400'}
                aria-hidden="true"
              />
              <span
                className={
                  isLive
                    ? 'text-[12px] font-semibold leading-4 text-gw-primary dark:text-[#34D399]'
                    : 'text-[12px] font-semibold leading-4 text-[#92400E] dark:text-amber-300'
                }
              >
                {isLive ? 'Data langsung' : 'Demo Data'}
              </span>
            </span>

            <span
              className={
                isEmergencyStopped || telemetry.isEmergencyStopped
                  ? 'order-2 inline-flex items-center gap-2 rounded-[24px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 dark:border-rose-800 dark:bg-rose-950 lg:order-none lg:px-4 lg:py-2'
                  : 'order-2 inline-flex items-center gap-2 rounded-[24px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 dark:border-[#065F46] dark:bg-gw-techIcon lg:order-none lg:px-4 lg:py-2'
              }
            >
              <span
                className={
                  isEmergencyStopped || telemetry.isEmergencyStopped
                    ? 'h-[6px] w-[6px] rounded-full bg-[#B91C1C] dark:bg-rose-400 lg:h-[7px] lg:w-[7px]'
                    : 'h-[6px] w-[6px] rounded-full bg-[#047857] dark:bg-[#34D399] lg:h-[7px] lg:w-[7px]'
                }
                aria-hidden="true"
              />
              <span
                className={
                  isEmergencyStopped || telemetry.isEmergencyStopped
                    ? 'text-[12px] font-bold leading-4 tracking-[0.8px] text-[#991B1B] dark:text-rose-300'
                    : 'text-[12px] font-bold leading-4 tracking-[0.8px] text-gw-primary dark:text-[#34D399]'
                }
              >
                {isEmergencyStopped || telemetry.isEmergencyStopped ? 'BERHENTI' : 'OPERASIONAL'}
              </span>
            </span>

            <span className="order-3 text-[12px] leading-4 text-gw-soft lg:order-none">
              <span className="lg:hidden">{clock}</span>
              <span className="hidden lg:inline">Diperbarui {clock}</span>
            </span>
          </div>
        </div>

        {error && (
          <span className="sr-only" role="status">
            Data mesin belum tersambung ke server. Angka di halaman ini memakai data demo.
          </span>
        )}

        {/* Status perangkat */}
        <div className="flex w-full flex-col gap-3 px-5 pb-5 pt-1 lg:gap-5 lg:px-0 lg:pb-0 lg:pt-0">
          <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink lg:hidden">Status perangkat</h2>
          <div className="grid w-full grid-cols-2 gap-[10px] lg:grid-cols-5 lg:gap-3">
            {devices.map((device, index) => (
              <div
                key={device.label}
                className={
                  index === devices.length - 1
                    ? 'col-span-2 flex flex-col gap-1 rounded-xl border border-gw-border bg-gw-card p-3 lg:col-span-1 lg:gap-2 lg:p-4'
                    : 'flex flex-col gap-1 rounded-xl border border-gw-border bg-gw-card p-3 lg:gap-2 lg:p-4'
                }
              >
                <div className="flex flex-row items-center gap-2">
                  <span
                    className={`h-[6px] w-[6px] rounded-full lg:h-[7px] lg:w-[7px] ${TONE_DOT[device.tone]}`}
                    aria-hidden="true"
                  />
                  <span className="text-[12px] font-medium leading-4 text-gw-muted lg:font-semibold lg:text-gw-ink">
                    {device.label}
                  </span>
                </div>
                <p className="text-[16px] font-bold leading-[22px] text-gw-ink">{device.value}</p>
                <p className="text-[12px] leading-4 text-gw-muted">
                  {device.label === 'IoT Controller' ? (
                    <>
                      <span className="lg:hidden">Heartbeat 3 s · terhubung</span>
                      <span className="hidden lg:inline">Heartbeat 3 s</span>
                    </>
                  ) : (
                    device.detail
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Hasil hari ini */}
        <div className="flex w-full flex-col gap-3 px-5 pb-5 lg:gap-5 lg:px-0 lg:pb-0">
          <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink lg:hidden">Hasil hari ini</h2>
          <div className="grid w-full grid-cols-2 gap-[10px] lg:grid-cols-4 lg:gap-3">
            {kpiCards.map((card) => (
              <div
                key={card.label}
                className="flex flex-col gap-1 rounded-xl border border-gw-border bg-gw-card px-4 py-3 lg:gap-2 lg:rounded-2xl lg:p-5"
              >
                <p className="whitespace-nowrap text-[12px] font-semibold leading-4 tracking-[0.2px] text-gw-muted lg:tracking-[1.1px]">
                  {card.label}
                </p>
                <div className="flex flex-row items-end gap-1 lg:gap-2">
                  <p className={`text-[28px] font-semibold leading-[38px] tracking-[-0.6px] lg:tracking-[-0.9px] ${card.tone}`}>
                    {card.value}
                  </p>
                  <p className="pb-[6px] text-[12px] font-medium leading-4 text-gw-muted lg:pb-1">{card.unit}</p>
                </div>
                <p className={`text-[12px] leading-[1.4] text-gw-muted lg:max-w-none lg:whitespace-nowrap lg:leading-4 ${card.noteWidth}`}>{card.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex w-full flex-col gap-5 px-5 pb-5 lg:flex-row lg:items-start lg:px-0 lg:pb-0">
          <div className="flex w-full flex-col gap-5 lg:w-[812px] lg:shrink-0">
            {/* Distribusi kategori */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gw-border bg-gw-card p-4 lg:p-5">
              <div className="flex flex-row items-center justify-between">
                <div className="flex flex-col gap-0 lg:gap-1">
                  <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Distribusi kategori</h2>
                  <p className="hidden text-[12px] leading-4 text-gw-muted lg:block">
                    Persentase objek terdeteksi hari ini
                  </p>
                </div>
                <span className="text-[12px] leading-4 text-gw-muted lg:inline-flex lg:items-center lg:rounded-lg lg:border lg:border-gw-border lg:bg-gw-bg lg:px-3 lg:py-1 lg:font-medium lg:text-gw-body">
                  Hari ini
                </span>
              </div>

              <p className="text-[12px] leading-4 text-gw-muted lg:hidden">Persentase objek terdeteksi hari ini</p>

              {isLive && totalItems === 0 ? (
                <p className="rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
                  Belum ada objek terdeteksi hari ini.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {distribution.map((item) => (
                    <li key={item.id} className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-3">
                      <div className="flex items-center justify-between lg:w-16 lg:shrink-0 lg:justify-start lg:gap-2">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-[7px] w-[7px] rounded-full"
                            style={{ backgroundColor: WASTE_CATEGORIES[item.id].color }}
                            aria-hidden="true"
                          />
                          <span className="text-[12px] font-medium leading-4 text-gw-subtle">
                            {WASTE_CATEGORIES[item.id].name}
                          </span>
                        </span>
                        <span className="text-[12px] font-semibold leading-4 text-gw-muted lg:hidden">
                          {item.percent}%
                        </span>
                      </div>
                      <div className="h-[6px] w-full rounded-[24px] bg-gw-line lg:h-2 lg:flex-1">
                        <div
                          className="h-[6px] rounded-[24px] lg:h-2"
                          style={{ width: `${item.percent}%`, backgroundColor: WASTE_CATEGORIES[item.id].color }}
                        />
                      </div>
                      <span className="hidden w-12 text-right text-[12px] font-semibold leading-4 text-gw-ink lg:block">
                        {item.percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Alur deteksi → pemilahan */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gw-border bg-gw-card p-4 lg:gap-4 lg:p-5">
              <div className="flex flex-col gap-3 lg:gap-1">
                <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Alur deteksi → pemilahan</h2>
                <p className="text-[12px] leading-[1.5] text-gw-muted lg:leading-4">
                  <span className="lg:hidden">
                    Angka SORTED berasal dari konfirmasi arm robot, bukan dari deteksi kamera.
                  </span>
                  <span className="hidden lg:inline">
                    Objek terdeteksi belum tentu berhasil dipilah. Angka SORTED berasal dari konfirmasi arm robot.
                  </span>
                </p>
              </div>

              <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                {flow.map((step, index) => (
                  <React.Fragment key={step.label}>
                    <div className="flex flex-row items-center justify-between rounded-lg border border-gw-border bg-gw-track px-3 py-2 lg:w-[135.6px] lg:shrink-0 lg:flex-col lg:items-start lg:gap-1 lg:py-[13px]">
                      <div className="flex flex-row items-center gap-2 lg:gap-0">
                        <span className="text-[12px] font-semibold leading-4 text-gw-muted lg:hidden">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[12px] font-semibold leading-4 tracking-[0.6px] text-gw-body lg:tracking-[1.1px] lg:text-gw-muted">
                          {step.label}
                        </span>
                      </div>
                      <span
                        className={`text-[16px] font-bold leading-[22px] ${
                          index === flow.length - 1
                            ? 'text-gw-primary dark:text-[#34D399]'
                            : index === flow.length - 2
                              ? 'text-[#AE5F05] dark:text-[#F59E0B]'
                              : 'text-gw-ink'
                        }`}
                      >
                        {formatNumber(step.value)}
                      </span>
                    </div>
                    {index < flow.length - 1 && (
                      <span className="hidden w-[7px] text-[20px] leading-[27px] text-[#72777E] dark:text-gw-muted lg:block" aria-hidden="true">
                        ›
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-[4px] rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2 py-1 dark:border-rose-800 dark:bg-rose-950 lg:gap-2 lg:rounded-[24px] lg:px-3">
                  <span className="h-[6px] w-[6px] rounded-full bg-[#DC2626] dark:bg-rose-400" aria-hidden="true" />
                  <span className="text-[12px] font-bold leading-4 text-[#B91C1C] dark:text-rose-300 lg:font-semibold lg:text-[#991B1B] lg:dark:text-rose-300">
                    FAILED {formatNumber(failed)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-[4px] rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-1 dark:border-gw-border dark:bg-gw-track lg:gap-2 lg:rounded-[24px] lg:bg-[#F1F5F9] lg:dark:bg-gw-track lg:px-3">
                  <span className="h-[6px] w-[6px] rounded-full bg-gw-muted" aria-hidden="true" />
                  <span className="text-[12px] font-bold leading-4 text-gw-body lg:font-semibold">
                    REJECTED {formatNumber(DEMO.rejected)}
                  </span>
                </span>
                <p className="hidden text-[12px] leading-4 text-gw-muted lg:block lg:flex-1 lg:text-right">
                  Confidence &lt; 0,50 → ditolak
                </p>
              </div>

              <p className="text-[12px] leading-4 text-gw-muted lg:hidden">Confidence &lt; 0,50 → ditolak</p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-5 lg:w-[512px] lg:shrink-0">
            {/* Kapasitas penampungan */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gw-border bg-gw-card p-4 lg:p-5">
              <div className="flex flex-row items-center justify-between">
                <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Kapasitas penampungan</h2>
                <span className="inline-flex rounded-lg border border-gw-border bg-gw-track px-2 py-1 text-[12px] font-semibold leading-4 text-gw-muted lg:rounded-lg">
                  Estimasi
                </span>
              </div>
              <p className="text-[12px] leading-[1.5] text-gw-muted lg:leading-4">
                Dihitung dari jumlah objek masuk, bukan volume atau berat aktual.
              </p>

              {isLive && capacityBins.length === 0 ? (
                <p className="rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
                  Belum ada data kapasitas.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {capacityList.map((item) => (
                    <li key={item.id} className="flex flex-col gap-1">
                      <div className="flex flex-row items-center justify-between">
                        <span className="text-[12px] font-medium leading-4 text-gw-subtle">
                          {WASTE_CATEGORIES[item.id].name}
                        </span>
                        <span className="text-[12px] font-semibold leading-4 text-gw-muted">
                          {formatNumber(item.items)} objek · {item.capacity}%
                        </span>
                      </div>
                      <div className="h-[6px] w-full rounded-[24px] bg-gw-line">
                        <div
                          className="h-[6px] rounded-[24px]"
                          style={{
                            width: `${Math.min(100, item.capacity)}%`,
                            backgroundColor: WASTE_CATEGORIES[item.id].color,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Aktivitas terakhir */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gw-border bg-gw-card p-4 lg:p-5">
              <div className="flex flex-row items-center justify-between">
                <h2 className="text-[16px] font-bold leading-[22px] text-gw-ink">Aktivitas terakhir</h2>
                <Link
                  href="/live-cam"
                  className="text-[12px] font-semibold leading-4 text-gw-primary transition-colors hover:text-gw-primaryHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary dark:text-[#34D399] dark:hover:text-[#6EE7B7]"
                >
                  Lihat riwayat →
                </Link>
              </div>
              <ul className="flex flex-col">
                {activities.map((item) => (
                  <li key={`${item.time}-${item.text}`} className="flex flex-row items-center gap-3 py-2 lg:py-0 lg:[&:not(:last-child)]:mb-3">
                    <span className="w-[52px] shrink-0 text-[12px] font-semibold leading-[18px] text-gw-muted lg:w-[56px] lg:font-medium lg:leading-4">
                      {item.time}
                    </span>
                    <span
                      className={`h-[5px] w-[5px] shrink-0 rounded-full lg:h-[5px] lg:w-[5px] ${TONE_DOT[item.tone]}`}
                      aria-hidden="true"
                    />
                    <span className="text-[12px] leading-[18px] text-gw-body lg:leading-4">{item.text}</span>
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
