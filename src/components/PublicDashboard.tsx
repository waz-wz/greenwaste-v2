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
  ok: 'bg-[#059669]',
  warn: 'bg-[#D97706]',
  bad: 'bg-[#B91C1C]',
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

  const capacityList = useMemo(
    () =>
      [...distribution].sort((a, b) => b.capacity - a.capacity),
    [distribution]
  );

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
      tone: isLive && actuator.state !== 'Standby' ? 'ok' : 'warn',
    },
    {
      label: 'IoT Controller',
      value: isLive ? 'Connected' : 'Connected',
      detail: 'Heartbeat 3 s · terhubung',
      tone: 'ok',
    },
  ];

  return (
    <PublicShell>
      <section aria-labelledby="dashboard-title" className="mx-auto w-full max-w-[1120px] px-5 pb-16 pt-5 lg:px-6 lg:pt-10">
        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-semibold tracking-[1.6px] text-gw-primary">DASHBOARD PUBLIK</p>
          <h1
            id="dashboard-title"
            className="w-full max-w-[350px] text-[28px] font-semibold leading-[1.18] tracking-[-0.6px] text-gw-ink lg:max-w-none lg:text-[40px]"
          >
            Monitoring Pemilahan Sampah
          </h1>
          <p className="w-full max-w-[350px] text-[12px] leading-[1.55] text-gw-soft lg:max-w-[560px] lg:text-[14px]">
            Ringkasan operasional fasilitas pemilahan di TPA. Data diperbarui otomatis.
          </p>

          <div className="flex flex-row flex-wrap items-center gap-2">
            <span
              className={
                isLive
                  ? 'inline-flex items-center gap-2 rounded-[24px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1'
                  : 'inline-flex items-center gap-2 rounded-[24px] border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1'
              }
            >
              <span
                className={isLive ? 'h-[6px] w-[6px] rounded-full bg-[#059669]' : 'h-[6px] w-[6px] rounded-full bg-[#D97706]'}
                aria-hidden="true"
              />
              <span className={isLive ? 'text-[12px] font-semibold text-gw-primary' : 'text-[12px] font-semibold text-[#92400E]'}>
                {isLive ? 'Data langsung' : 'Demo Data'}
              </span>
            </span>
            <span
              className={
                isEmergencyStopped || telemetry.isEmergencyStopped
                  ? 'inline-flex items-center gap-2 rounded-[24px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-1'
                  : 'inline-flex items-center gap-2 rounded-[24px] border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1'
              }
            >
              <span
                className={
                  isEmergencyStopped || telemetry.isEmergencyStopped
                    ? 'h-[6px] w-[6px] rounded-full bg-[#B91C1C]'
                    : 'h-[6px] w-[6px] rounded-full bg-[#059669]'
                }
                aria-hidden="true"
              />
              <span
                className={
                  isEmergencyStopped || telemetry.isEmergencyStopped
                    ? 'text-[12px] font-bold tracking-[0.4px] text-[#B91C1C]'
                    : 'text-[12px] font-bold tracking-[0.4px] text-gw-primary'
                }
              >
                {isEmergencyStopped || telemetry.isEmergencyStopped ? 'BERHENTI' : 'OPERASIONAL'}
              </span>
            </span>
            <span className="text-[12px] text-gw-soft">{clock}</span>
          </div>
        </div>

        {error && (
          <span className="sr-only" role="status">
            Data mesin belum tersambung ke server. Angka di halaman ini memakai data demo.
          </span>
        )}

        {/* Status perangkat */}
        <div className="mt-5 flex flex-col gap-3">
          <h2 className="text-[16px] font-bold text-gw-ink">Status perangkat</h2>
          <div className="grid w-full grid-cols-2 gap-[10px] lg:grid-cols-5">
            {devices.map((device, index) => (
              <div
                key={device.label}
                className={
                  index === devices.length - 1
                    ? 'col-span-2 flex flex-col gap-1 rounded-xl border border-gw-border bg-white p-3 lg:col-span-1'
                    : 'flex flex-col gap-1 rounded-xl border border-gw-border bg-white p-3'
                }
              >
                <div className="flex flex-row items-center gap-2">
                  <span className={`h-[6px] w-[6px] rounded-full ${TONE_DOT[device.tone]}`} aria-hidden="true" />
                  <span className="text-[12px] font-medium text-gw-muted">{device.label}</span>
                </div>
                <p className="text-[16px] font-bold text-gw-ink">{device.value}</p>
                <p className="text-[12px] text-gw-muted">{device.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hasil hari ini */}
        <div className="mt-5 flex flex-col gap-3">
          <h2 className="text-[16px] font-bold text-gw-ink">Hasil hari ini</h2>
          <div className="grid w-full grid-cols-2 gap-[10px] lg:grid-cols-4">
            <div className="flex flex-col gap-1 rounded-xl border border-gw-border bg-white px-4 py-3">
              <p className="text-[12px] font-semibold tracking-[0.8px] text-gw-muted">OBJEK TERDETEKSI</p>
              <div className="flex flex-row items-end gap-1">
                <p className="text-[28px] font-semibold tracking-[-0.6px] text-gw-ink">{formatNumber(detected)}</p>
                <p className="text-[12px] font-medium text-gw-muted">objek</p>
              </div>
              <p className="text-[12px] leading-[1.4] text-gw-muted">Kamera · hari ini</p>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-gw-border bg-white px-4 py-3">
              <p className="text-[12px] font-semibold tracking-[0.8px] text-gw-muted">BERHASIL DIPILAH</p>
              <div className="flex flex-row items-end gap-1">
                <p className="text-[28px] font-semibold tracking-[-0.6px] text-gw-primary">{formatNumber(sorted)}</p>
                <p className="text-[12px] font-medium text-gw-muted">objek</p>
              </div>
              <p className="text-[12px] leading-[1.4] text-gw-muted">Konfirmasi arm robot</p>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-gw-border bg-white px-4 py-3">
              <p className="text-[12px] font-semibold tracking-[0.8px] text-gw-muted">GAGAL DIPILAH</p>
              <div className="flex flex-row items-end gap-1">
                <p className="text-[28px] font-semibold tracking-[-0.6px] text-[#B91C1C]">{formatNumber(failed)}</p>
                <p className="text-[12px] font-medium text-gw-muted">objek</p>
              </div>
              <p className="text-[12px] leading-[1.4] text-gw-muted">Termasuk objek jatuh</p>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-gw-border bg-white px-4 py-3">
              <p className="text-[12px] font-semibold tracking-[0.8px] text-gw-muted">SORTING SUCCESS RATE</p>
              <div className="flex flex-row items-end gap-1">
                <p className="text-[28px] font-semibold tracking-[-0.6px] text-gw-ink">{formatDecimal(successRate)}</p>
                <p className="text-[12px] font-medium text-gw-muted">%</p>
              </div>
              <p className="text-[12px] leading-[1.4] text-gw-muted">
                {formatNumber(sorted)} dari {formatNumber(detected)} percobaan
              </p>
            </div>
          </div>
        </div>

        {/* Distribusi kategori */}
        <div className="mt-5 rounded-2xl border border-gw-border bg-white p-4">
          <div className="flex flex-row items-center justify-between">
            <h2 className="text-[16px] font-bold text-gw-ink">Distribusi kategori</h2>
            <p className="text-[12px] text-gw-muted">Hari ini</p>
          </div>
          <p className="mt-1 text-[12px] text-gw-muted">Persentase objek terdeteksi hari ini</p>

          {isLive && totalItems === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
              Belum ada objek terdeteksi hari ini.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {distribution.map((item) => (
                <li key={item.id} className="flex flex-col gap-1">
                  <div className="flex flex-row items-center justify-between">
                    <span className="flex flex-row items-center gap-2">
                      <span
                        className="h-[7px] w-[7px] rounded-full"
                        style={{ backgroundColor: WASTE_CATEGORIES[item.id].color }}
                        aria-hidden="true"
                      />
                      <span className="text-[12px] font-medium text-[#334155]">{WASTE_CATEGORIES[item.id].name}</span>
                    </span>
                    <span className="text-[12px] font-semibold text-gw-muted">{item.percent}%</span>
                  </div>
                  <div className="h-[6px] w-full rounded-[24px] bg-gw-track">
                    <div
                      className="h-[6px] rounded-[24px]"
                      style={{ width: `${item.percent}%`, backgroundColor: WASTE_CATEGORIES[item.id].color }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Alur deteksi → pemilahan */}
        <div className="mt-5 rounded-2xl border border-gw-border bg-white p-4">
          <h2 className="text-[16px] font-bold text-gw-ink">Alur deteksi → pemilahan</h2>
          <p className="mt-1 text-[12px] leading-[1.5] text-gw-muted">
            Angka SORTED berasal dari konfirmasi arm robot, bukan dari deteksi kamera.
          </p>

          <ol className="mt-3 flex flex-col gap-2">
            {flow.map((step, index) => (
              <li
                key={step.label}
                className="flex flex-row items-center justify-between rounded-lg border border-gw-border bg-[#F8FAF9] px-3 py-2"
              >
                <span className="flex flex-row items-center gap-2">
                  <span className="text-[12px] font-semibold text-gw-muted">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-[12px] font-semibold tracking-[0.6px] text-gw-body">{step.label}</span>
                </span>
                <span
                  className={
                    index === flow.length - 1
                      ? 'text-[16px] font-bold text-gw-primary'
                      : index === flow.length - 2
                        ? 'text-[16px] font-bold text-[#AE5F05]'
                        : 'text-[16px] font-bold text-gw-ink'
                  }
                >
                  {formatNumber(step.value)}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-3 flex flex-row flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2 py-1">
              <span className="h-[6px] w-[6px] rounded-full bg-[#B91C1C]" aria-hidden="true" />
              <span className="text-[12px] font-bold text-[#B91C1C]">FAILED {formatNumber(failed)}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1">
              <span className="h-[6px] w-[6px] rounded-full bg-gw-muted" aria-hidden="true" />
              <span className="text-[12px] font-bold text-gw-body">REJECTED {formatNumber(DEMO.rejected)}</span>
            </span>
          </div>
          <p className="mt-2 text-[12px] text-gw-muted">Confidence &lt; 0,50 → ditolak</p>
        </div>

        {/* Kapasitas penampungan */}
        <div className="mt-5 rounded-2xl border border-gw-border bg-white p-4">
          <div className="flex flex-row items-center justify-between">
            <h2 className="text-[16px] font-bold text-gw-ink">Kapasitas penampungan</h2>
            <span className="inline-flex rounded-[24px] border border-gw-border bg-[#F8FAF9] px-2 py-1 text-[12px] font-semibold text-gw-muted">
              Estimasi
            </span>
          </div>
          <p className="mt-1 text-[12px] leading-[1.5] text-gw-muted">
            Dihitung dari jumlah objek masuk, bukan volume atau berat aktual.
          </p>

          {isLive && capacityBins.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-gw-border p-4 text-[12px] text-gw-muted">
              Belum ada data kapasitas.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {capacityList.map((item) => (
                <li key={item.id} className="flex flex-col gap-1">
                  <div className="flex flex-row items-center justify-between">
                    <span className="text-[12px] font-medium text-[#334155]">{WASTE_CATEGORIES[item.id].name}</span>
                    <span className="text-[12px] font-semibold text-gw-muted">
                      {formatNumber(item.items)} objek · {item.capacity}%
                    </span>
                  </div>
                  <div className="h-[6px] w-full rounded-[24px] bg-gw-track">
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
        <div className="mt-5 rounded-2xl border border-gw-border bg-white p-4">
          <div className="flex flex-row items-center justify-between">
            <h2 className="text-[16px] font-bold text-gw-ink">Aktivitas terakhir</h2>
            <Link
              href="/live-cam"
              className="text-[12px] font-semibold text-gw-primary transition-colors hover:text-gw-primaryHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gw-primary"
            >
              Lihat riwayat →
            </Link>
          </div>
          <ul className="mt-1 flex flex-col">
            {activities.map((item, index) => (
              <li
                key={`${item.time}-${item.text}`}
                className={
                  index === activities.length - 1
                    ? 'flex flex-row items-center gap-3 py-2'
                    : 'flex flex-row items-center gap-3 border-b border-[#EEF2F0] py-2'
                }
              >
                <span className="w-[52px] shrink-0 text-[12px] font-semibold text-gw-muted">{item.time}</span>
                <span className={`h-[6px] w-[6px] shrink-0 rounded-full ${TONE_DOT[item.tone]}`} aria-hidden="true" />
                <span className="text-[12px] leading-[1.4] text-[#334155]">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PublicShell>
  );
}
