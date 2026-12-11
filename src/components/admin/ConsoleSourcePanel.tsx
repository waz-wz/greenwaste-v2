'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlipHorizontal2,
  MonitorPlay,
  Radio,
  Video,
  X,
} from 'lucide-react';
import { CameraSource, IpCameraInfo } from '@/types';
import { cn } from '@/lib/utils';

interface ConsoleSourcePanelProps {
  isOpen: boolean;
  onClose: () => void;
  cameraSource: CameraSource;
  onSelectSource: (source: CameraSource) => void;
  ipCamera: IpCameraInfo;
  onConfigureIpCamera: (url: string, apiKey?: string) => void;
  isMirrorEnabled: boolean;
  onToggleMirror: () => void;
}

const SOURCE_OPTIONS: Array<{
  value: CameraSource;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'simulation', label: 'Simulasi', icon: MonitorPlay },
  { value: 'webcam', label: 'Kamera', icon: Camera },
  { value: 'ipcam', label: 'IP Cam', icon: Radio },
];

function ipStatusLabel(ipCamera: IpCameraInfo, isActive: boolean) {
  if (!isActive) return 'Tidak aktif';
  switch (ipCamera.status) {
    case 'online':
      return 'Online';
    case 'connecting':
      return 'Menghubungkan…';
    case 'error':
      return 'Offline';
    default:
      return 'Menunggu';
  }
}

export function ConsoleSourcePanel({
  isOpen,
  onClose,
  cameraSource,
  onSelectSource,
  ipCamera,
  onConfigureIpCamera,
  isMirrorEnabled,
  onToggleMirror,
}: ConsoleSourcePanelProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [url, setUrl] = useState(ipCamera.url ?? '');
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    setUrl(ipCamera.url ?? '');
  }, [ipCamera.url]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const statusLabel =
    cameraSource === 'ipcam'
      ? ipStatusLabel(ipCamera, cameraSource === 'ipcam')
      : cameraSource === 'webcam'
        ? 'Kamera lokal aktif'
        : 'Jalur simulasi';

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextUrl = url.trim();
    if (nextUrl.length < 8) return;
    onConfigureIpCamera(nextUrl, apiKey.trim() ? apiKey.trim() : undefined);
    setApiKey('');
    onSelectSource('ipcam');
  };

  return (
    <div
      className="fixed inset-0 z-[90]"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan sumber kamera"
    >
      <button
        type="button"
        aria-label="Tutup pengaturan sumber"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
      />

      <div className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-[#16202b] bg-[#0b1219] text-slate-200 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#16202b] px-4 py-3">
          <div className="flex items-center gap-2">
            <Video className="h-4 w-4 text-cyan-400" />
            <span className="text-sm font-bold">Sumber Kamera</span>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan sumber"
            className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div
            role="group"
            aria-label="Pilih sumber kamera"
            className="grid grid-cols-3 gap-1 rounded-lg bg-[#0e151d] p-1 text-[11px] font-semibold"
          >
            {SOURCE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isActive = cameraSource === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectSource(option.value)}
                  className={cn(
                    'inline-flex items-center justify-center gap-1 rounded-md px-1 py-1.5 transition-colors',
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {option.label}
                </button>
              );
            })}
          </div>

          <p className="text-[10px] text-slate-400">Aktif: {statusLabel}</p>

          {cameraSource === 'simulation' && (
            <p className="text-[11px] leading-relaxed text-slate-400">
              Kamera tidak dibuka. Deteksi mengikuti alur simulasi backend dan
              overlay bbox tetap ditampilkan di viewport.
            </p>
          )}

          {cameraSource === 'webcam' && (
            <div className="space-y-2 text-[11px] leading-relaxed text-slate-400">
              <p>
                Frame webcam dikirim ke server untuk inference. Izinkan akses
                kamera pada browser saat diminta.
              </p>
              <p className="text-slate-400">
                Kamera yang dipakai adalah kamera default perangkat ini.
              </p>
            </div>
          )}

          {cameraSource === 'ipcam' && (
            <form onSubmit={handleSubmit} className="space-y-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                  URL stream
                </span>
                <input
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="http://192.168.1.10:8080/video"
                  className="w-full rounded-lg border border-[#22303d] bg-[#0e151d] px-2.5 py-1.5 text-xs text-slate-200"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                  Token (opsional)
                </span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder={ipCamera.tokenSet ? 'Token tersimpan' : 'X-Api-Key'}
                  className="w-full rounded-lg border border-[#22303d] bg-[#0e151d] px-2.5 py-1.5 text-xs text-slate-200"
                />
              </label>
              {ipCamera.error && (
                <p role="alert" className="text-[10px] font-medium text-rose-400">
                  {ipCamera.error}
                </p>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700"
              >
                <MonitorPlay className="h-3 w-3" />
                Terapkan
              </button>
            </form>
          )}

          <button
            type="button"
            aria-pressed={isMirrorEnabled}
            onClick={onToggleMirror}
            className={cn(
              'inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#22303d] bg-[#0e151d] px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition-colors',
              isMirrorEnabled && 'border-emerald-500/50 text-emerald-300'
            )}
          >
            <FlipHorizontal2 className="h-3 w-3" />
            Mirror {isMirrorEnabled ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>
      </div>
    </div>
  );
}
