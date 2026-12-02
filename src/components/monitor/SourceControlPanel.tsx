'use client';

import React, { useEffect, useRef } from 'react';
import {
  Camera,
  FlipHorizontal2,
  MonitorPlay,
  RefreshCw,
  Usb,
  X,
} from 'lucide-react';
import type { CameraSourceMode } from '@/types';
import { useCameraSources } from '@/hooks/useCameraSources';
import { cn } from '@/lib/utils';

const SOURCE_OPTIONS: Array<{ value: CameraSourceMode; label: string }> = [
  { value: 'simulation', label: 'Simulasi' },
  { value: 'on-device', label: 'On-device' },
  { value: 'usb', label: 'USB' },
  { value: 'stream', label: 'Stream' },
];

interface SourceControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
}

/**
 * Drawer pengaturan sumber kamera untuk V1.
 *
 * Catatan arsitektur: `SourceControlPanelContent` memanggil
 * `useCameraSources()` sendiri, sehingga state-nya TERPISAH dari
 * `CameraViewport`. Panel ini murni untuk mengatur preferensi sumber dan
 * menampilkan diagnostik; ia tidak mengubah feed yang sedang tampil di
 * viewport, karena viewport memegang instance hook-nya sendiri.
 *
 * TODO(berikutnya): naikkan `useCameraSources` ke satu provider agar panel
 * dan viewport berbagi satu state — lihat catatan di ringkasan akhir.
 */
export function SourceControlPanelContent({
  onClose,
  theme = 'dark',
}: {
  onClose: () => void;
  theme?: 'dark' | 'light';
}) {
  const {
    sourceMode,
    setSourceMode,
    isDeviceSource,
    facingMode,
    selectFacingMode,
    selectedDeviceId,
    setSelectedDeviceId,
    cameraDevices,
    cameraError,
    retryCamera,
    isMirrorEnabled,
    setIsMirrorEnabled,
    streamUrlInput,
    setStreamUrlInput,
    streamApiKeyInput,
    setStreamApiKeyInput,
    streamApiKeyError,
    streamInputError,
    setStreamInputError,
    setStreamApiKeyError,
    handleStreamSubmit,
    sourceStatusLabel,
  } = useCameraSources();

  const isDark = theme === 'dark';
  const fieldClass = isDark
    ? 'w-full rounded-lg border border-[#22303d] bg-[#0e151d] px-2.5 py-1.5 text-xs text-slate-200'
    : 'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800';

  return (
    <>
      <div
        className={cn(
          'flex items-center justify-between border-b px-4 py-3',
          isDark ? 'border-[#16202b]' : 'border-slate-200'
        )}
      >
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4" />
          <span className="text-sm font-bold">Sumber Kamera</span>
        </div>
        <button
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
          className={cn(
            'grid grid-cols-4 gap-1 rounded-lg p-1 text-[11px] font-semibold',
            isDark ? 'bg-[#0e151d]' : 'bg-slate-100'
          )}
        >
          {SOURCE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={sourceMode === option.value}
              onClick={() => setSourceMode(option.value)}
              className={cn(
                'rounded-md px-1 py-1.5 transition-colors',
                sourceMode === option.value
                  ? isDark
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-white text-emerald-700 shadow-sm'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <p className={cn('text-[10px]', isDark ? 'text-slate-500' : 'text-slate-500')}>
          Aktif: {sourceStatusLabel}
        </p>

        {sourceMode === 'on-device' && (
          <fieldset>
            <legend className="mb-1 text-[10px] font-semibold opacity-60">
              Arah kamera
            </legend>
            <div className="flex gap-1">
              {(['user', 'environment'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={!selectedDeviceId && facingMode === mode}
                  onClick={() => selectFacingMode(mode)}
                  className={cn(
                    'flex-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors',
                    !selectedDeviceId && facingMode === mode
                      ? isDark
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-emerald-600 text-white'
                      : isDark
                        ? 'bg-[#0e151d] text-slate-400'
                        : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {mode === 'user' ? 'Depan' : 'Belakang'}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {isDeviceSource && (
          <label className="block">
            <span className="mb-1 block text-[10px] font-semibold opacity-60">
              {sourceMode === 'usb' ? 'Perangkat USB' : 'Perangkat'}
            </span>
            <select
              value={selectedDeviceId}
              onChange={(event) => setSelectedDeviceId(event.target.value)}
              className={fieldClass}
            >
              <option value="">
                {sourceMode === 'usb' ? '— Pilih kamera USB —' : 'Otomatis'}
              </option>
              {cameraDevices.map((device) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label}
                </option>
              ))}
            </select>
          </label>
        )}

        {sourceMode === 'usb' && (
          <p className="flex gap-1.5 text-[10px] leading-relaxed opacity-60">
            <Usb className="mt-0.5 h-3 w-3 shrink-0" />
            Kamera USB dibuka lewat getUserMedia. Label perangkat baru muncul
            setelah izin kamera diberikan.
          </p>
        )}

        {isDeviceSource && cameraError && (
          <div className="space-y-2">
            <p role="alert" className="text-[11px] font-semibold text-rose-400">
              {cameraError}
            </p>
            <button
              type="button"
              onClick={retryCamera}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
            >
              <RefreshCw className="h-3 w-3" />
              Coba Lagi
            </button>
          </div>
        )}

        {sourceMode === 'stream' && (
          <form onSubmit={handleStreamSubmit} className="space-y-2">
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold opacity-60">
                URL stream
              </span>
              <input
                type="url"
                value={streamUrlInput}
                onChange={(event) => {
                  setStreamUrlInput(event.target.value);
                  if (streamInputError) setStreamInputError(null);
                }}
                placeholder="http://192.168.1.10:8080/video"
                aria-invalid={Boolean(streamInputError)}
                className={cn(fieldClass, streamInputError && 'border-rose-400')}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold opacity-60">
                Token (opsional)
              </span>
              <input
                type="password"
                value={streamApiKeyInput}
                onChange={(event) => {
                  setStreamApiKeyInput(event.target.value);
                  if (streamApiKeyError) setStreamApiKeyError(null);
                }}
                placeholder="X-Api-Key"
                aria-invalid={Boolean(streamApiKeyError)}
                className={cn(fieldClass, streamApiKeyError && 'border-rose-400')}
              />
            </label>
            {(streamInputError || streamApiKeyError) && (
              <p role="alert" className="text-[10px] font-medium text-rose-400">
                {streamInputError ?? streamApiKeyError}
              </p>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
            >
              <MonitorPlay className="h-3 w-3" />
              Terapkan
            </button>
          </form>
        )}

        <button
          type="button"
          aria-pressed={isMirrorEnabled}
          onClick={() => setIsMirrorEnabled(!isMirrorEnabled)}
          className={cn(
            'inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors',
            isDark
              ? 'border-[#22303d] bg-[#0e151d] text-slate-300'
              : 'border-slate-300 bg-white text-slate-600',
            isMirrorEnabled && 'border-emerald-500/50 text-emerald-400'
          )}
        >
          <FlipHorizontal2 className="h-3 w-3" />
          Mirror {isMirrorEnabled ? 'Aktif' : 'Nonaktif'}
        </button>
      </div>
    </>
  );
}

export function SourceControlPanel({ isOpen, onClose, theme = 'dark' }: SourceControlPanelProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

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
      <div
        className={cn(
          'absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l shadow-2xl',
          theme === 'dark'
            ? 'border-[#16202b] bg-[#0b1219] text-slate-200'
            : 'border-slate-200 bg-white text-slate-900'
        )}
      >
        <SourceControlPanelContent onClose={onClose} theme={theme} />
      </div>
    </div>
  );
}
