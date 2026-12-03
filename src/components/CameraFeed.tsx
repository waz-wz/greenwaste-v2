'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Video, AlertCircle, RefreshCw, Play, Pause } from 'lucide-react';
import { DetectionEvent } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface CameraFeedProps {
  currentDetection: DetectionEvent | null;
  isEmergencyStopped: boolean;
  conveyorSpeed: number;
  isPaused?: boolean;
  onTogglePause?: () => void;
  readOnly?: boolean;
}

export function CameraFeed({
  currentDetection,
  isEmergencyStopped,
  conveyorSpeed,
  isPaused = false,
  onTogglePause,
  readOnly = false,
}: CameraFeedProps) {
  const [sourceMode, setSourceMode] = useState<'sim' | 'webcam'>('sim');
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const categoryMeta = currentDetection
    ? WASTE_CATEGORIES[currentDetection.category]
    : null;

  useEffect(() => {
    if (sourceMode === 'webcam') {
      startWebcam();
    } else {
      stopWebcam();
    }

    return () => {
      stopWebcam();
    };
  }, [sourceMode]);

  const startWebcam = async () => {
    setWebcamError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser tidak mendukung akses kamera.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setIsWebcamActive(true);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Izin kamera ditolak atau kamera tidak ditemukan.';
      setWebcamError(errorMessage);
      setIsWebcamActive(false);
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsWebcamActive(false);
  };

  const isRunning = conveyorSpeed > 0 && !isEmergencyStopped && !isPaused;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            <Camera className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-white">
            Kamera Pemilah
          </span>
        </div>

        {readOnly ? (
          <div
            className={cn(
              'flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold border',
              isEmergencyStopped
                ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
            )}
          >
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                isEmergencyStopped ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'
              )}
            />
            <span>{isEmergencyStopped ? 'Kamera Berhenti' : 'Siaran Langsung'}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Pause / Play button */}
            {onTogglePause && (
              <button
                type="button"
                onClick={onTogglePause}
                title={isPaused ? 'Lanjutkan' : 'Jeda Sebentar'}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors',
                  isPaused
                    ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-300'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                )}
              >
                {isPaused ? (
                  <>
                    <Play className="w-3 h-3" />
                    <span>Lanjut</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>Jeda</span>
                  </>
                )}
              </button>
            )}

            {/* Source Toggle: Simulasi vs Kamera Laptop */}
            <div className="flex items-center bg-slate-200/70 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setSourceMode('sim')}
                className={cn(
                  'px-2.5 py-1 rounded-md transition-all',
                  sourceMode === 'sim'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                Simulasi
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('webcam')}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded-md transition-all',
                  sourceMode === 'webcam'
                    ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                <Video className="w-3 h-3" />
                <span>Kamera</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 16:9 Viewport */}
      <div className="relative w-full aspect-video bg-slate-100 dark:bg-slate-950 overflow-hidden select-none">
        {sourceMode === 'webcam' ? (
          /* Live Webcam View */
          <div className="relative w-full h-full flex items-center justify-center bg-slate-900">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                'w-full h-full object-cover',
                !isWebcamActive && 'hidden'
              )}
            />

            {webcamError && (
              <div className="p-4 text-center text-xs text-rose-200 max-w-xs flex flex-col items-center">
                <AlertCircle className="w-8 h-8 text-rose-400 mb-2" />
                <p className="font-semibold text-sm">{webcamError}</p>
                <p className="text-xs text-slate-300 mt-1">
                  Izinkan akses kamera pada browser Anda untuk menampilkan video.
                </p>
                <button
                  type="button"
                  onClick={startWebcam}
                  className="mt-3 flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Coba Lagi
                </button>
              </div>
            )}

            {!webcamError && !isWebcamActive && (
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                Menghubungkan ke kamera laptop...
              </div>
            )}
          </div>
        ) : (
          /* Friendly Simulated Conveyor View */
          <div className="absolute inset-0 flex flex-col justify-between bg-slate-100 dark:bg-slate-950">
            <div className="h-3 bg-slate-200/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />

            <div className="relative flex-1 flex items-center justify-center">
              <div className="w-full h-32 sm:h-36 bg-slate-200/70 dark:bg-slate-900/80 border-y border-slate-300 dark:border-slate-800 relative flex items-center justify-center">
                {/* Conveyor animation */}
                <div
                  className={cn(
                    'absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,transparent_85%,rgba(15,23,42,0.06)_85%,rgba(15,23,42,0.06)_100%)] dark:bg-[linear-gradient(90deg,transparent_0%,transparent_85%,rgba(255,255,255,0.04)_85%,rgba(255,255,255,0.04)_100%)] bg-[length:40px_100%]',
                    isRunning && 'animate-conveyor'
                  )}
                />

                <span className="text-slate-400 dark:text-slate-600 text-xs font-semibold tracking-wider pointer-events-none">
                  {isRunning
                    ? 'JALUR SAMPAH BERJALAN ➔'
                    : isPaused
                    ? 'SIMULASI DIJEDA'
                    : 'JALUR BERHENTI'}
                </span>

                {/* Simulated Object Silhouette */}
                {currentDetection && !isEmergencyStopped && (
                  <div
                    className="absolute transition-all duration-300 ease-out flex items-center justify-center"
                    style={{
                      left: `${currentDetection.bbox.x}%`,
                      top: `${currentDetection.bbox.y}%`,
                      width: `${currentDetection.bbox.width}%`,
                      height: `${currentDetection.bbox.height}%`,
                    }}
                  >
                    <div
                      className="w-4/5 h-4/5 rounded-xl flex items-center justify-center bg-white/80 dark:bg-slate-900/70 shadow-sm transition-all"
                      style={{
                        border: `2px dashed ${categoryMeta?.color}`,
                      }}
                    >
                      <WasteIcon
                        category={currentDetection.category}
                        className="w-7 h-7"
                        style={{ color: categoryMeta?.color }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="h-3 bg-slate-200/80 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800" />
          </div>
        )}

        {/* Real-Time Bounding Box Overlay */}
        {currentDetection && !isEmergencyStopped && (
          <div
            className="absolute transition-all duration-300 ease-out pointer-events-none"
            style={{
              left: `${currentDetection.bbox.x}%`,
              top: `${currentDetection.bbox.y}%`,
              width: `${currentDetection.bbox.width}%`,
              height: `${currentDetection.bbox.height}%`,
            }}
          >
            <div
              className="w-full h-full relative rounded-xl border-2 transition-all"
              style={{
                borderColor: categoryMeta?.color || '#06b6d4',
              }}
            >
              {/* Floating Label Badge */}
              <div
                className="absolute -top-7 left-0 flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold text-white shadow-sm whitespace-nowrap"
                style={{
                  backgroundColor: categoryMeta?.color || '#06b6d4',
                }}
              >
                <WasteIcon
                  category={currentDetection.category}
                  className="w-3.5 h-3.5 text-white"
                />
                <span>
                  {currentDetection.category} • {currentDetection.confidence}%
                </span>
              </div>

              {/* Item name pill underneath */}
              <div className="absolute -bottom-6 left-0 px-2.5 py-0.5 rounded-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shadow-sm">
                {currentDetection.itemName}
              </div>
            </div>
          </div>
        )}

        {/* Emergency Stop Overlay */}
        {isEmergencyStopped && (
          <div className="absolute inset-0 bg-rose-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-20">
            <AlertCircle className="w-10 h-10 text-white mb-2" />
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Mesin Sedang Berhenti
            </h3>
            <p className="text-sm sm:text-base text-rose-100 max-w-xs mt-1">
              {readOnly
                ? 'Mesin sedang dimatikan sementara oleh pengurus.'
                : 'Tekan tombol "Nyalakan Mesin" di pojok kanan atas untuk melanjutkan.'}
            </p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div
        className={cn(
          'px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2',
          readOnly ? 'text-sm sm:text-base' : 'text-xs'
        )}
      >
        <span className="text-slate-600 dark:text-slate-400">
          {readOnly
            ? 'Pantauan Langsung Jalur Pemilah'
            : sourceMode === 'webcam'
            ? 'Tampilan: Kamera Laptop'
            : 'Tampilan: Simulasi'}
        </span>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-600 dark:text-slate-400">Terdeteksi:</span>
          {currentDetection && !isEmergencyStopped ? (
            <span
              className={cn(
                'font-bold px-2.5 py-0.5 rounded-full',
                readOnly ? 'text-sm sm:text-base' : 'text-xs',
                categoryMeta?.lightTextClass
              )}
              style={{
                backgroundColor: `${categoryMeta?.color}1a`,
              }}
            >
              {currentDetection.category} ({currentDetection.confidence}%)
            </span>
          ) : (
            <span className="text-slate-400 italic">Menunggu sampah...</span>
          )}
        </div>
      </div>
    </div>
  );
}
