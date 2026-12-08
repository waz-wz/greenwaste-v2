'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Video, AlertCircle, RefreshCw, Play, Pause, Radio } from 'lucide-react';
import { CameraSource, DetectionEvent, IpCameraInfo } from '@/types';
import { useDetectionSocket } from '@/hooks/useDetectionSocket';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { API_BASE_URL } from '@/lib/api';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface CameraFeedProps {
  currentDetection: DetectionEvent | null;
  isEmergencyStopped: boolean;
  conveyorSpeed: number;
  cameraSource: CameraSource;
  ipCamera: IpCameraInfo;
  onCameraSourceChange?: (source: CameraSource) => void;
  isPaused?: boolean;
  onTogglePause?: () => void;
  readOnly?: boolean;
}

export function CameraFeed({
  currentDetection,
  isEmergencyStopped,
  conveyorSpeed,
  cameraSource,
  ipCamera,
  onCameraSourceChange,
  isPaused = false,
  onTogglePause,
  readOnly = false,
}: CameraFeedProps) {
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [liveDetection, setLiveDetection] = useState<DetectionEvent | null>(null);
  const [frameTick, setFrameTick] = useState(0);
  const [ipFrameFailed, setIpFrameFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleLiveDetection = useCallback((event: DetectionEvent) => {
    setLiveDetection(event);
  }, []);

  const {
    status: detectionSocketStatus,
    error: detectionSocketError,
    sendFrame,
  } = useDetectionSocket(handleLiveDetection, !readOnly && cameraSource === 'webcam');

  // Public/read-only viewers only ever see the simulated monitor for local
  // webcam sources so a visitor's laptop camera is never activated. The IP cam
  // frame is proxied by the backend, so it is safe to show publicly.
  const viewMode: CameraSource =
    readOnly && cameraSource === 'webcam' ? 'simulation' : cameraSource;

  const displayDetection =
    viewMode === 'webcam' ? liveDetection : currentDetection;

  const categoryMeta = displayDetection
    ? WASTE_CATEGORIES[displayDetection.category]
    : null;

  useEffect(() => {
    if (viewMode === 'webcam') {
      startWebcam();
    } else {
      stopWebcam();
    }

    return () => {
      stopWebcam();
    };
  }, [viewMode]);

  useEffect(() => {
    setLiveDetection(null);
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'ipcam' || ipCamera.status !== 'online') return;
    const timer = setInterval(() => setFrameTick((tick) => tick + 1), 1000);
    return () => clearInterval(timer);
  }, [viewMode, ipCamera.status]);

  useEffect(() => {
    setIpFrameFailed(false);
  }, [viewMode, ipCamera.url, ipCamera.status]);

  useEffect(() => {
    if (viewMode !== 'webcam' || !isWebcamActive || isEmergencyStopped) return;

    const timer = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;
      if (!video.videoWidth || !video.videoHeight) return;

      const width = 640;
      const height = Math.round((width * video.videoHeight) / video.videoWidth);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      const context = canvas.getContext('2d');
      if (!context) return;
      context.drawImage(video, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) sendFrame(blob);
        },
        'image/jpeg',
        0.7
      );
    }, 1500);

    return () => clearInterval(timer);
  }, [viewMode, isWebcamActive, isEmergencyStopped, sendFrame]);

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
  const readOnlyOffline =
    viewMode === 'ipcam' && ipCamera.status !== 'online';
  const readOnlyLabel = isEmergencyStopped
    ? 'Kamera Berhenti'
    : viewMode === 'ipcam'
    ? ipCamera.status === 'error'
      ? 'Kamera Offline'
      : ipCamera.status === 'online'
      ? 'Siaran Langsung'
      : 'Menghubungkan...'
    : 'Siaran Langsung';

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
                : readOnlyOffline
                ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300'
            )}
          >
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                isEmergencyStopped
                  ? 'bg-rose-500'
                  : readOnlyOffline
                  ? 'bg-amber-500'
                  : 'bg-emerald-500 animate-pulse'
              )}
            />
            <span>{readOnlyLabel}</span>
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

            {/* Source Toggle: Simulasi vs Kamera Laptop vs IP Camera */}
            {onCameraSourceChange && (
              <div className="flex items-center bg-slate-200/70 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => onCameraSourceChange('simulation')}
                  className={cn(
                    'px-2.5 py-1 rounded-md transition-all',
                    cameraSource === 'simulation'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  Simulasi
                </button>
                <button
                  type="button"
                  onClick={() => onCameraSourceChange('webcam')}
                  className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-md transition-all',
                    cameraSource === 'webcam'
                      ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  <Video className="w-3 h-3" />
                  <span>Kamera</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCameraSourceChange('ipcam')}
                  className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-md transition-all',
                    cameraSource === 'ipcam'
                      ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  <Radio className="w-3 h-3" />
                  <span>IP Cam</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 16:9 Viewport */}
      <div className="relative w-full aspect-video bg-slate-100 dark:bg-slate-950 overflow-hidden select-none">
        {viewMode === 'webcam' ? (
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

            <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

            {isWebcamActive && (
              <div className="absolute bottom-2 left-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/70 text-[11px] font-semibold text-white">
                <span
                  className={cn(
                    'w-2 h-2 rounded-full',
                    detectionSocketStatus === 'open'
                      ? 'bg-emerald-400 animate-pulse'
                      : 'bg-amber-400'
                  )}
                />
                <span>
                  {detectionSocketStatus === 'open'
                    ? 'AI server terhubung'
                    : 'Menghubungkan AI server...'}
                </span>
              </div>
            )}

            {detectionSocketError && isWebcamActive && (
              <div className="absolute bottom-2 right-2 max-w-[60%] px-2.5 py-1 rounded-lg bg-rose-900/80 text-[11px] text-rose-100">
                {detectionSocketError}
              </div>
            )}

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
        ) : viewMode === 'ipcam' ? (
          /* IP camera frame proxied by the backend */
          <div className="relative w-full h-full flex items-center justify-center bg-slate-900 overflow-hidden">
            {ipCamera.status === 'online' && !ipFrameFailed ? (
              <img
                src={`${API_BASE_URL}/api/v1/system/ip-camera/frame?t=${frameTick}`}
                alt="Streaming kamera IP pemilah sampah"
                className="w-full h-full object-contain"
                onLoad={() => setIpFrameFailed(false)}
                onError={() => setIpFrameFailed(true)}
              />
            ) : (
              <div className="p-4 text-center text-xs text-slate-300 max-w-xs flex flex-col items-center">
                {ipCamera.status === 'error' ? (
                  <AlertCircle className="w-8 h-8 text-rose-400 mb-2" />
                ) : (
                  <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin mb-2" />
                )}
                <p className="font-semibold text-sm text-white">
                  {ipCamera.status === 'error'
                    ? 'Kamera IP tidak terhubung'
                    : ipCamera.status === 'online'
                    ? 'Menunggu frame kamera IP...'
                    : 'Menghubungkan kamera IP...'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {ipCamera.error ??
                    (ipCamera.url
                      ? ipCamera.url
                      : 'Atur URL dan API key kamera IP di halaman Setting.')}
                </p>
              </div>
            )}

            <div className="absolute bottom-2 left-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/70 text-[11px] font-semibold text-white">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  ipCamera.status === 'online'
                    ? 'bg-emerald-400 animate-pulse'
                    : ipCamera.status === 'error'
                    ? 'bg-rose-400'
                    : 'bg-amber-400'
                )}
              />
              <span>
                {ipCamera.status === 'online'
                  ? 'IP Cam online'
                  : ipCamera.status === 'error'
                  ? 'IP Cam offline'
                  : ipCamera.status === 'connecting'
                  ? 'Menghubungkan IP Cam...'
                  : 'IP Cam belum aktif'}
              </span>
            </div>

            {ipCamera.status === 'online' && ipFrameFailed && (
              <div className="absolute bottom-2 right-2 max-w-[60%] px-2.5 py-1 rounded-lg bg-amber-900/80 text-[11px] text-amber-100">
                Frame belum tersedia, mencoba lagi...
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
                {displayDetection && !isEmergencyStopped && (
                  <div
                    className="absolute transition-all duration-300 ease-out flex items-center justify-center"
                    style={{
                      left: `${displayDetection.bbox.x}%`,
                      top: `${displayDetection.bbox.y}%`,
                      width: `${displayDetection.bbox.width}%`,
                      height: `${displayDetection.bbox.height}%`,
                    }}
                  >
                    <div
                      className="w-4/5 h-4/5 rounded-xl flex items-center justify-center bg-white/80 dark:bg-slate-900/70 shadow-sm transition-all"
                      style={{
                        border: `2px dashed ${categoryMeta?.color}`,
                      }}
                    >
                      <WasteIcon
                        category={displayDetection.category}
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
        {displayDetection && !isEmergencyStopped && (
          <div
            className="absolute transition-all duration-300 ease-out pointer-events-none"
            style={{
              left: `${displayDetection.bbox.x}%`,
              top: `${displayDetection.bbox.y}%`,
              width: `${displayDetection.bbox.width}%`,
              height: `${displayDetection.bbox.height}%`,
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
                  category={displayDetection.category}
                  className="w-3.5 h-3.5 text-white"
                />
                <span>
                  {displayDetection.category} • {displayDetection.confidence}%
                </span>
              </div>

              {/* Item name pill underneath */}
              <div className="absolute -bottom-6 left-0 px-2.5 py-0.5 rounded-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shadow-sm">
                {displayDetection.itemName}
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
            : viewMode === 'webcam'
            ? 'Tampilan: Kamera Laptop'
            : viewMode === 'ipcam'
            ? 'Tampilan: IP Camera'
            : 'Tampilan: Simulasi'}
        </span>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-600 dark:text-slate-400">Terdeteksi:</span>
          {displayDetection && !isEmergencyStopped ? (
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
              {displayDetection.category} ({displayDetection.confidence}%)
            </span>
          ) : (
            <span className="text-slate-400 italic">Menunggu sampah...</span>
          )}
        </div>
      </div>
    </div>
  );
}
