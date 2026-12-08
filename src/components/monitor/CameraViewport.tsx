'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  FlipHorizontal2,
  MonitorPlay,
  RefreshCw,
  Usb,
} from 'lucide-react';
import type { CameraSourceMode, DetectionEvent, WasteCategory } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { useCameraSources } from '@/hooks/useCameraSources';
import { WasteIcon } from '@/components/WasteIcon';
import { cn } from '@/lib/utils';

export type CameraVariant = 'console' | 'tiles' | 'rail';

interface CameraViewportProps {
  variant: CameraVariant;
  currentDetection: DetectionEvent | null;
  isEmergencyStopped: boolean;
  showDetectionOverlay?: boolean;
  /**
   * Badge tujuan aktuator di dalam frame. Dirender dengan `visibility` agar
   * tinggi layout tidak berubah saat badge muncul/hilang.
   */
  divertTarget?: WasteCategory | null;
  className?: string;
  /**
   * Teruskan `h-full` agar viewport mengisi tinggi induk (dipakai V1 yang
   * dikunci tanpa scroll). Default memakai rasio aspek.
   */
  fill?: boolean;
  /**
   * Sembunyikan baris konfigurasi sumber. Dipakai V1 karena konfigurasinya
   * dipindah ke panel overlay.
   */
  hideSourceControls?: boolean;
}

const SOURCE_OPTIONS: Array<{ value: CameraSourceMode; label: string }> = [
  { value: 'simulation', label: 'Simulasi' },
  { value: 'on-device', label: 'On-device' },
  { value: 'usb', label: 'USB' },
  { value: 'stream', label: 'Stream' },
];

const VARIANT_TONE: Record<
  CameraVariant,
  {
    shell: string;
    bar: string;
    tabWrap: string;
    tabActive: string;
    tabIdle: string;
    button: string;
    text: string;
    subtext: string;
  }
> = {
  console: {
    shell: 'rounded-xl border border-[#16202b] bg-[#0b1219]',
    bar: 'border-b border-[#16202b] px-3 py-2',
    tabWrap: 'bg-[#0e151d] border border-[#22303d]',
    tabActive: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40',
    tabIdle: 'text-slate-400 hover:text-slate-200 border border-transparent',
    button:
      'border border-[#22303d] bg-[#0e151d] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300',
    text: 'text-white',
    subtext: 'text-slate-400',
  },
  tiles: {
    shell: 'rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900',
    bar: 'border-b border-slate-200 px-3 py-2 dark:border-slate-800',
    tabWrap: 'bg-slate-100 dark:bg-slate-800',
    tabActive: 'bg-white text-emerald-700 shadow-sm dark:bg-slate-700 dark:text-emerald-300',
    tabIdle: 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
    button:
      'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    text: 'text-slate-900 dark:text-white',
    subtext: 'text-slate-500 dark:text-slate-400',
  },
  rail: {
    shell: 'rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950',
    bar: 'border-b border-slate-200 px-3 py-2 dark:border-slate-800',
    tabWrap: 'bg-white dark:bg-slate-800',
    tabActive: 'bg-slate-900 text-white dark:bg-white dark:text-slate-900',
    tabIdle: 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
    button:
      'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    text: 'text-slate-900 dark:text-white',
    subtext: 'text-slate-500 dark:text-slate-400',
  },
};

const DOT_CLASS: Record<CameraVariant, string> = {
  console:
    'bg-[radial-gradient(circle,rgba(148,163,184,0.18)_1px,transparent_1px)] [background-size:18px_18px]',
  tiles: 'bg-[#0f172a]',
  rail: 'bg-[#0f172a]',
};

/**
 * Viewport kamera bersama untuk V1/V2/V3. Layout luar berbeda, logika sumber
 * (simulasi / on-device / USB / stream) memakai satu hook.
 */
export function CameraViewport({
  variant,
  currentDetection,
  isEmergencyStopped,
  showDetectionOverlay = true,
  divertTarget = null,
  className,
  fill = false,
  hideSourceControls = false,
}: CameraViewportProps) {
  const tone = VARIANT_TONE[variant];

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
    isCameraActive,
    videoRef,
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
    activeStreamUrl,
    handleStreamSubmit,
    retryStream,
    handleStreamLoad,
    handleStreamError,
    streamMediaUrl,
    streamFormat,
    streamError,
    isStreamLoading,
    streamRetryGeneration,
    sourceStatusLabel,
  } = useCameraSources({ initialSource: 'simulation' });

  const categoryMeta = currentDetection
    ? WASTE_CATEGORIES[currentDetection.category]
    : null;

  const overlayEnabled = showDetectionOverlay && !isEmergencyStopped;
  const noDeviceSelected = sourceMode === 'usb' && !selectedDeviceId;

  return (
    <div
      className={cn(
        'overflow-hidden',
        tone.shell,
        fill && 'flex h-full min-h-0 flex-col',
        className
      )}
    >
      {/* Bilah sumber */}
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2',
          tone.bar,
          hideSourceControls && 'hidden'
        )}
      >
        <div className="flex items-center gap-2">
          <Camera className="h-3.5 w-3.5" />
          <span className={cn('text-xs font-bold', tone.text)}>Sumber Kamera</span>
          <span className={cn('text-[10px]', tone.subtext)}>{sourceStatusLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Pilih sumber kamera"
            className={cn(
              'flex max-w-full items-center overflow-x-auto rounded-lg p-0.5 text-[11px] font-semibold',
              tone.tabWrap
            )}
          >
            {SOURCE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={sourceMode === option.value}
                onClick={() => setSourceMode(option.value)}
                className={cn(
                  'shrink-0 rounded-md px-2.5 py-1 transition-colors',
                  sourceMode === option.value ? tone.tabActive : tone.tabIdle
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={isMirrorEnabled}
            onClick={() => setIsMirrorEnabled(!isMirrorEnabled)}
            title="Cermin gambar"
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors',
              tone.button,
              isMirrorEnabled &&
                'border-emerald-400 text-emerald-700 dark:border-emerald-500/50 dark:text-emerald-300'
            )}
          >
            <FlipHorizontal2 className="h-3 w-3" />
            <span className="hidden sm:inline">Mirror</span>
          </button>
        </div>
      </div>

      {/* Panel konfigurasi per sumber */}
      {isDeviceSource && !hideSourceControls && (
        <div
          className={cn(
            'flex flex-wrap items-end gap-3 border-b px-3 py-2',
            variant === 'console'
              ? 'border-[#16202b] bg-[#0b1219]'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          )}
        >
          {sourceMode === 'on-device' && (
            <fieldset className="min-w-0">
              <legend className={cn('mb-1 text-[10px] font-semibold', tone.subtext)}>
                Arah kamera
              </legend>
              <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                {(['user', 'environment'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={!selectedDeviceId && facingMode === mode}
                    onClick={() => selectFacingMode(mode)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors',
                      !selectedDeviceId && facingMode === mode
                        ? 'bg-white shadow-sm dark:bg-slate-700'
                        : 'text-slate-500 dark:text-slate-400',
                      !selectedDeviceId && facingMode === mode && tone.text
                    )}
                  >
                    {mode === 'user' ? 'Depan' : 'Belakang'}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <label className="min-w-0 flex-1">
            <span className={cn('mb-1 block text-[10px] font-semibold', tone.subtext)}>
              {sourceMode === 'usb' ? 'Perangkat USB' : 'Perangkat'}
            </span>
            <select
              value={selectedDeviceId}
              onChange={(event) => setSelectedDeviceId(event.target.value)}
              className={cn(
                'w-full rounded-lg border px-2.5 py-1.5 text-[11px] font-medium',
                variant === 'console'
                  ? 'border-[#22303d] bg-[#0e151d] text-slate-200'
                  : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              )}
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

          <button
            type="button"
            onClick={retryCamera}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold',
              tone.button
            )}
          >
            <RefreshCw className="h-3 w-3" />
            Coba Lagi
          </button>
        </div>
      )}

      {sourceMode === 'usb' && !hideSourceControls && (
        <p
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 text-[10px] leading-relaxed',
            variant === 'console'
              ? 'border-b border-[#16202b] bg-[#0b1219] text-slate-500'
              : 'border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
          )}
        >
          <Usb className="h-3 w-3 shrink-0" />
          Kamera USB dibuka lewat getUserMedia. Browser tidak memberi akses UVC
          mentah, dan label perangkat baru muncul setelah izin kamera diberikan.
        </p>
      )}

      {sourceMode === 'stream' && !hideSourceControls && (
        <form
          onSubmit={handleStreamSubmit}
          className={cn(
            'flex flex-wrap items-end gap-2 border-b px-3 py-2',
            variant === 'console'
              ? 'border-[#16202b] bg-[#0b1219]'
              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          )}
        >
          <label className="min-w-0 flex-1">
            <span className={cn('mb-1 block text-[10px] font-semibold', tone.subtext)}>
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
              className={cn(
                'w-full rounded-lg border px-2.5 py-1.5 text-[11px]',
                streamInputError
                  ? 'border-rose-400'
                  : variant === 'console'
                    ? 'border-[#22303d] bg-[#0e151d] text-slate-200'
                    : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              )}
            />
          </label>
          <label className="min-w-0 sm:w-48">
            <span className={cn('mb-1 block text-[10px] font-semibold', tone.subtext)}>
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
              className={cn(
                'w-full rounded-lg border px-2.5 py-1.5 text-[11px]',
                streamApiKeyError
                  ? 'border-rose-400'
                  : variant === 'console'
                    ? 'border-[#22303d] bg-[#0e151d] text-slate-200'
                    : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              )}
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
          >
            <MonitorPlay className="h-3 w-3" />
            Terapkan
          </button>
          <button
            type="button"
            onClick={retryStream}
            disabled={!activeStreamUrl}
            className={cn(
              'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold disabled:opacity-40',
              tone.button
            )}
          >
            <RefreshCw className="h-3 w-3" />
            Ulang
          </button>
          {(streamInputError || streamApiKeyError) && (
            <p role="alert" className="w-full text-[10px] font-medium text-rose-500">
              {streamInputError ?? streamApiKeyError}
            </p>
          )}
        </form>
      )}

      {/* Viewport */}
      <div
        className={cn(
          'relative w-full overflow-hidden select-none bg-slate-950',
          fill ? 'min-h-0 flex-1' : variant === 'console' ? 'aspect-[16/10]' : 'aspect-video'
        )}
      >
        {sourceMode === 'simulation' ? (
          <SimulationFeed variant={variant} />
        ) : isDeviceSource ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                'h-full w-full object-cover',
                isMirrorEnabled && '-scale-x-100',
                !isCameraActive && 'hidden'
              )}
            />

            {noDeviceSelected ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <Usb className="h-8 w-8 text-slate-500" />
                <p className="text-sm font-semibold text-slate-200">
                  Pilih kamera USB
                </p>
                <p className="max-w-xs text-[11px] text-slate-400">
                  Tancapkan kamera, lalu pilih perangkatnya pada daftar di atas.
                </p>
              </div>
            ) : cameraError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <AlertCircle className="h-8 w-8 text-rose-400" />
                <p role="alert" className="max-w-sm text-sm font-semibold text-rose-200">
                  {cameraError}
                </p>
                <button
                  type="button"
                  onClick={retryCamera}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                >
                  <RefreshCw className="h-3 w-3" />
                  Coba Lagi
                </button>
              </div>
            ) : (
              !isCameraActive && (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs text-slate-300">
                  <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
                  Menghubungkan kamera…
                </div>
              )
            )}
          </>
        ) : (
          <div className="absolute inset-0">
            {activeStreamUrl && streamFormat === 'video' && (
              <video
                key={`stream-video-${streamRetryGeneration}-${activeStreamUrl}`}
                src={streamMediaUrl}
                autoPlay
                playsInline
                muted
                onLoadedData={handleStreamLoad}
                onError={handleStreamError}
                className={cn(
                  'h-full w-full object-contain',
                  isMirrorEnabled && '-scale-x-100',
                  (isStreamLoading || streamError) && 'invisible'
                )}
              />
            )}

            {activeStreamUrl && streamFormat === 'image' && (
              <img
                key={`stream-image-${streamRetryGeneration}-${activeStreamUrl}`}
                src={streamMediaUrl}
                alt="Tampilan stream kamera"
                onLoad={handleStreamLoad}
                onError={handleStreamError}
                className={cn(
                  'h-full w-full object-contain',
                  isMirrorEnabled && '-scale-x-100',
                  (isStreamLoading || streamError) && 'invisible'
                )}
              />
            )}

            {!activeStreamUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <MonitorPlay className="h-8 w-8 text-slate-400" />
                <p className="text-sm font-semibold text-slate-200">Belum ada stream</p>
                <p className="text-[11px] text-slate-400">
                  Masukkan URL stream di atas, lalu tekan Terapkan.
                </p>
              </div>
            )}

            {streamError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                <AlertCircle className="mb-2 h-8 w-8 text-rose-400" />
                <p role="alert" className="max-w-sm text-sm font-semibold text-rose-200">
                  {streamError}
                </p>
                <button
                  type="button"
                  onClick={retryStream}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                >
                  <RefreshCw className="h-3 w-3" />
                  Coba Lagi
                </button>
              </div>
            )}
          </div>
        )}

        {/* Overlay bbox deteksi */}
        {overlayEnabled && currentDetection && (
          <div
            className="pointer-events-none absolute rounded-md border-2 transition-all duration-300 ease-out"
            style={{
              left: `${currentDetection.bbox.x}%`,
              top: `${currentDetection.bbox.y}%`,
              width: `${currentDetection.bbox.width}%`,
              height: `${currentDetection.bbox.height}%`,
              borderColor: categoryMeta?.color ?? '#10b981',
              boxShadow: `0 0 0 1px rgba(0,0,0,0.35), 0 0 22px ${categoryMeta?.color ?? '#10b981'}55`,
            }}
          >
            <span
              className="absolute -top-7 left-0 flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
              style={{ backgroundColor: categoryMeta?.color ?? '#10b981' }}
            >
              <WasteIcon category={currentDetection.category} className="h-3 w-3" />
              {currentDetection.category} {currentDetection.confidence}%
            </span>
          </div>
        )}

        <span
          className={cn(
            'pointer-events-none absolute right-2 top-2 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider',
            variant === 'console'
              ? 'border-cyan-500/20 bg-[#0b1219]/60 text-slate-400'
              : 'border-slate-300/30 bg-black/50 text-slate-300'
          )}
        >
          bbox simulasi
        </span>

        {/* Badge tujuan aktuator: selalu menempati ruang (visibility, bukan display). */}
        <span
          aria-hidden={!divertTarget}
          className={cn(
            'pointer-events-none absolute right-2 top-10 flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider backdrop-blur transition-opacity duration-200',
            divertTarget ? 'opacity-100' : 'invisible opacity-0'
          )}
          style={
            divertTarget
              ? {
                  borderColor: `${WASTE_CATEGORIES[divertTarget].color}70`,
                  backgroundColor: `${WASTE_CATEGORIES[divertTarget].color}26`,
                  color: WASTE_CATEGORIES[divertTarget].color,
                }
              : undefined
          }
        >
          <ArrowRight className="h-2.5 w-2.5 shrink-0" />
          dialihkan ke
          <span className="font-black">
            {divertTarget ? WASTE_CATEGORIES[divertTarget].name : 'Kaca'}
          </span>
        </span>

        {/* Penanda sumber */}
        <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              isEmergencyStopped
                ? 'bg-rose-500'
                : sourceMode === 'simulation'
                  ? 'bg-slate-400'
                  : 'bg-emerald-400'
            )}
          />
          {sourceMode === 'simulation'
            ? 'Simulasi'
            : sourceMode === 'on-device'
              ? 'On-device'
              : sourceMode === 'usb'
                ? 'USB'
                : 'Stream'}
        </span>
      </div>

      {/* Kaki: item aktif */}
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-[11px]',
          tone.bar.replace('border-b', 'border-t'),
          hideSourceControls && 'hidden'
        )}
      >
        <span className={tone.subtext}>{sourceStatusLabel}</span>
        {currentDetection && !isEmergencyStopped ? (
          <span
            className="rounded-full px-2 py-0.5 font-bold"
            style={{
              backgroundColor: `${categoryMeta?.color}22`,
              color: categoryMeta?.color,
            }}
          >
            {currentDetection.itemName}
          </span>
        ) : (
          <span className={cn('italic', tone.subtext)}>Menunggu sampah…</span>
        )}
      </div>
    </div>
  );
}

/** Placeholder simulasi (tanpa kamera fisik). */
function SimulationFeed({ variant }: { variant: CameraVariant }) {
  return (
    <div
      className={cn(
        'absolute inset-0 flex items-center justify-center',
        DOT_CLASS[variant]
      )}
    >
      <div className="text-center">
        <Camera className="mx-auto h-8 w-8 text-slate-500" />
        <p className="mt-2 text-xs font-semibold text-slate-300">
          Mode simulasi
        </p>
        <p className="mt-0.5 text-[10px] text-slate-500">
          Pilih On-device, USB, atau Stream untuk kamera nyata.
        </p>
      </div>
    </div>
  );
}
