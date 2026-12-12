'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  FlipHorizontal2,
  RefreshCw,
  Radio,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { useDetectionSocket } from '@/hooks/useDetectionSocket';
import { CameraSource, DetectionEvent, IpCameraInfo, WasteCategory } from '@/types';
import { WasteIcon } from '@/components/WasteIcon';
import { cn } from '@/lib/utils';

interface ConsoleCameraViewportProps {
  currentDetection: DetectionEvent | null;
  isEmergencyStopped: boolean;
  cameraSource: CameraSource;
  ipCamera: IpCameraInfo;
  divertTarget: WasteCategory | null;
  isMirrorEnabled: boolean;
  onToggleMirror: () => void;
  className?: string;
}

const SOURCE_LABEL: Record<CameraSource, string> = {
  simulation: 'Simulasi',
  webcam: 'Kamera',
  ipcam: 'IP Cam',
};

const srgbChannel = (value: number): number => {
  const channel = value / 255;
  return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
};

const relativeLuminance = (hex: string): number => {
  const value = hex.replace('#', '');
  return (
    0.2126 * srgbChannel(parseInt(value.slice(0, 2), 16)) +
    0.7152 * srgbChannel(parseInt(value.slice(2, 4), 16)) +
    0.0722 * srgbChannel(parseInt(value.slice(4, 6), 16))
  );
};

const contrastRatio = (a: number, b: number): number =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const WHITE_LUMINANCE = 1;
const OVERLAY_INK_LUMINANCE = relativeLuminance('#0B1220');

/**
 * Label overlay kamera berada di atas warna kategori. Teks putih gagal 4,5:1
 * pada lima dari enam warna kategori, sedangkan tinta gelap gagal pada kategori
 * gelap (metal). Pilih foreground dengan rasio kontras tertinggi tanpa mengubah
 * `WASTE_CATEGORIES` (AGENTS §10).
 */
function overlayTextClass(categoryColor?: string): string {
  if (!categoryColor || !/^#[0-9a-f]{6}$/i.test(categoryColor)) return 'text-white';
  const background = relativeLuminance(categoryColor);
  const whiteRatio = contrastRatio(WHITE_LUMINANCE, background);
  const inkRatio = contrastRatio(OVERLAY_INK_LUMINANCE, background);
  return whiteRatio >= inkRatio ? 'text-white' : 'text-[#0B1220]';
}

/**
 * Viewport kamera konsol operator: satu layar penuh, overlay bbox, dan badge
 * tujuan aktuator. Sumber mengikuti state backend (simulasi/webcam/IP cam),
 * bukan sumber lokal terpisah seperti V1 lama.
 */
export function ConsoleCameraViewport({
  currentDetection,
  isEmergencyStopped,
  cameraSource,
  ipCamera,
  divertTarget,
  isMirrorEnabled,
  onToggleMirror,
  className,
}: ConsoleCameraViewportProps) {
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

  const { status: socketStatus, error: socketError, sendFrame } = useDetectionSocket(
    handleLiveDetection,
    cameraSource === 'webcam'
  );

  const displayDetection =
    cameraSource === 'webcam' ? liveDetection ?? currentDetection : currentDetection;
  const categoryMeta = displayDetection
    ? WASTE_CATEGORIES[displayDetection.category]
    : null;

  const stopWebcam = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setIsWebcamActive(false);
  }, []);

  const startWebcam = useCallback(async () => {
    setWebcamError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Browser tidak mendukung akses kamera.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setIsWebcamActive(true);
    } catch (error) {
      setWebcamError(
        error instanceof Error
          ? error.message
          : 'Izin kamera ditolak atau kamera tidak ditemukan.'
      );
      setIsWebcamActive(false);
    }
  }, []);

  useEffect(() => {
    setLiveDetection(null);
    setWebcamError(null);
    if (cameraSource === 'webcam') {
      void startWebcam();
    } else {
      stopWebcam();
    }

    return () => stopWebcam();
  }, [cameraSource, startWebcam, stopWebcam]);

  useEffect(() => {
    if (cameraSource !== 'ipcam' || ipCamera.status !== 'online') return;
    const timer = setInterval(() => {
      setFrameTick((tick) => tick + 1);
      // Satu frame gagal tidak boleh mematikan monitor permanen; coba lagi
      // pada tick berikutnya selama backend masih melaporkan kamera online.
      setIpFrameFailed(false);
    }, 1000);
    return () => clearInterval(timer);
  }, [cameraSource, ipCamera.status]);

  useEffect(() => {
    setIpFrameFailed(false);
  }, [cameraSource, ipCamera.url, ipCamera.status]);

  useEffect(() => {
    if (cameraSource !== 'webcam' || !isWebcamActive || isEmergencyStopped) return;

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
      canvas.toBlob((blob) => {
        if (blob) sendFrame(blob);
      }, 'image/jpeg', 0.7);
    }, 1500);

    return () => clearInterval(timer);
  }, [cameraSource, isWebcamActive, isEmergencyStopped, sendFrame]);

  const overlayEnabled = !isEmergencyStopped;

  return (
    <div
      className={cn(
        'flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[#16202b] bg-[#0b1219]',
        className
      )}
    >
      <div className="relative min-h-0 w-full flex-1 select-none overflow-hidden bg-slate-950">
        {cameraSource === 'simulation' ? (
          <SimulationFeed />
        ) : cameraSource === 'webcam' ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                'h-full w-full object-cover',
                isMirrorEnabled && '-scale-x-100',
                !isWebcamActive && 'hidden'
              )}
            />
            <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

            {webcamError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <AlertCircle className="h-8 w-8 text-rose-400" />
                <p role="alert" className="max-w-sm text-sm font-semibold text-rose-200">
                  {webcamError}
                </p>
                <button
                  type="button"
                  onClick={() => void startWebcam()}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700"
                >
                  <RefreshCw className="h-3 w-3" />
                  Coba Lagi
                </button>
              </div>
            ) : (
              !isWebcamActive && (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs text-slate-300">
                  <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
                  Menghubungkan kamera…
                </div>
              )
            )}
          </>
        ) : (
          <div className="absolute inset-0">
            {ipCamera.status === 'online' && !ipFrameFailed ? (
              <img
                key={`${ipCamera.url}-${frameTick}`}
                src={`${API_BASE_URL}/api/v1/system/ip-camera/frame?t=${frameTick}`}
                alt="Stream kamera IP pemilah sampah"
                className={cn(
                  'h-full w-full object-contain',
                  isMirrorEnabled && '-scale-x-100'
                )}
                onLoad={() => setIpFrameFailed(false)}
                onError={() => setIpFrameFailed(true)}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                {ipCamera.status === 'error' ? (
                  <AlertCircle className="h-8 w-8 text-rose-400" />
                ) : (
                  <RefreshCw className="h-7 w-7 animate-spin text-emerald-400" />
                )}
                <p className="text-sm font-semibold text-slate-200">
                  {ipCamera.status === 'error'
                    ? 'Kamera IP tidak terhubung'
                    : ipCamera.status === 'online'
                      ? 'Menunggu frame kamera IP…'
                      : 'Menghubungkan kamera IP…'}
                </p>
                <p className="max-w-xs text-[11px] text-slate-400">
                  {ipCamera.error ??
                    (ipCamera.url
                      ? ipCamera.url
                      : 'Atur URL dan token kamera IP lewat panel Sumber.')}
                </p>
              </div>
            )}

            {ipCamera.status === 'online' && ipFrameFailed && (
              <div className="absolute bottom-2 right-2 max-w-[60%] rounded-lg bg-amber-900/80 px-2.5 py-1 text-[11px] text-amber-100">
                Frame belum tersedia, mencoba lagi…
              </div>
            )}
          </div>
        )}

        {/* Bounding box deteksi */}
        {overlayEnabled && displayDetection && (
          <div
            className="pointer-events-none absolute rounded-md border-2 transition-all duration-300 ease-out"
            style={{
              left: `${displayDetection.bbox.x}%`,
              top: `${displayDetection.bbox.y}%`,
              width: `${displayDetection.bbox.width}%`,
              height: `${displayDetection.bbox.height}%`,
              borderColor: categoryMeta?.color ?? '#10b981',
              boxShadow: `0 0 0 1px rgba(0,0,0,0.35), 0 0 22px ${categoryMeta?.color ?? '#10b981'}55`,
            }}
          >
            <span
              className={cn(
                'absolute -top-7 left-0 flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold',
                overlayTextClass(categoryMeta?.color ?? '#10b981')
              )}
              style={{ backgroundColor: categoryMeta?.color ?? '#10b981' }}
            >
              <WasteIcon category={displayDetection.category} className="h-3 w-3" />
              {displayDetection.category} {displayDetection.confidence}%
            </span>
          </div>
        )}

        {/* Penanda sumber */}
        <span className="pointer-events-none absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              isEmergencyStopped
                ? 'bg-rose-500'
                : cameraSource === 'simulation'
                  ? 'bg-slate-400'
                  : cameraSource === 'webcam'
                    ? 'bg-emerald-400'
                    : ipCamera.status === 'online'
                      ? 'bg-emerald-400'
                      : ipCamera.status === 'error'
                        ? 'bg-rose-400'
                        : 'bg-amber-400'
            )}
          />
          {SOURCE_LABEL[cameraSource]}
        </span>

        {/* Badge tujuan aktuator: selalu menempati ruang (visibility). */}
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

        <button
          type="button"
          aria-pressed={isMirrorEnabled}
          onClick={onToggleMirror}
          title="Cermin gambar"
          className={cn(
            'absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-[#22303d] bg-[#0b1219]/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300 backdrop-blur transition-colors hover:border-cyan-500/40 hover:text-cyan-300',
            isMirrorEnabled && 'border-emerald-500/50 text-emerald-300'
          )}
        >
          <FlipHorizontal2 className="h-3 w-3" />
          Mirror
        </button>

        {/* Diagnostik kecil: status AI hanya untuk webcam. */}
        {cameraSource === 'webcam' && isWebcamActive && (
          <div className="absolute bottom-2 left-2 flex max-w-[70%] flex-col gap-1">
            <span className="flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  socketStatus === 'open' ? 'bg-emerald-400' : 'bg-amber-400'
                )}
              />
              {socketStatus === 'open'
                ? 'AI server terhubung'
                : 'Menghubungkan AI server…'}
            </span>
            {socketError && (
              <span className="rounded-md bg-rose-900/80 px-2 py-0.5 text-[10px] text-rose-100">
                {socketError}
              </span>
            )}
          </div>
        )}

        {cameraSource === 'ipcam' && ipCamera.status === 'idle' && (
          <div className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-slate-300 backdrop-blur">
            <Radio className="h-3 w-3" />
            IP Cam belum aktif
          </div>
        )}
      </div>
    </div>
  );
}

function SimulationFeed() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle,rgba(148,163,184,0.18)_1px,transparent_1px)] [background-size:18px_18px]">
      <div className="text-center">
        <Camera className="mx-auto h-8 w-8 text-slate-400" />
        <p className="mt-2 text-xs font-semibold text-slate-300">Mode simulasi</p>
        <p className="mt-0.5 text-[10px] text-slate-400">
          Pilih Kamera atau IP Cam lewat panel Sumber.
        </p>
      </div>
    </div>
  );
}
