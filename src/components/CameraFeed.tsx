'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  FlipHorizontal2,
  MonitorPlay,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import type {
  CameraDeviceDescriptor,
  CameraFacingMode,
  CameraSourceMode,
  CameraStreamFormat,
  DetectionEvent,
} from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { WasteIcon } from './WasteIcon';
import { cn } from '@/lib/utils';

interface CameraFeedProps {
  currentDetection: DetectionEvent | null;
  isEmergencyStopped: boolean;
  conveyorSpeed: number;
  isPaused: boolean;
  onTogglePause: () => void;
}

const SOURCE_OPTIONS: Array<{
  value: CameraSourceMode;
  label: string;
}> = [
  { value: 'simulation', label: 'Simulasi' },
  { value: 'on-device', label: 'On-device' },
  { value: 'stream', label: 'Stream' },
];

function stopMediaStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

function inferFacingModeFromLabel(label: string): CameraFacingMode | null {
  const normalizedLabel = label.toLocaleLowerCase('id-ID');

  if (/\b(belakang|back|rear|environment)\b/.test(normalizedLabel)) {
    return 'environment';
  }
  if (/\b(depan|front|user)\b/.test(normalizedLabel)) {
    return 'user';
  }

  return null;
}

function getCameraErrorMessage(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
      return 'Izin kamera ditolak. Izinkan akses kamera pada pengaturan browser, lalu coba lagi.';
    }
    if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
      return 'Kamera tidak ditemukan. Hubungkan kamera atau pilih perangkat lain.';
    }
    if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
      return 'Kamera sedang digunakan aplikasi lain atau tidak dapat dibuka.';
    }
    if (error.name === 'OverconstrainedError') {
      return 'Kamera yang dipilih tidak lagi tersedia. Pilih kamera lain dan coba lagi.';
    }
  }

  return 'Kamera gagal dibuka. Periksa perangkat dan izin browser, lalu coba lagi.';
}

const STREAM_URL_STORAGE_KEY = 'greenwaste-camera-stream-url';

type StreamUrlParseResult =
  | { ok: true; url: URL }
  | { ok: false; message: string };

function parseStreamUrl(rawValue: string): StreamUrlParseResult {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return {
      ok: false,
      message: 'URL stream masih kosong. Masukkan alamat stream terlebih dahulu.',
    };
  }

  // Camera appliances are commonly addressed as `ip:port/video`; default the
  // missing scheme to http:// so operators do not have to add it manually.
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `http://${trimmed}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return {
      ok: false,
      message:
        'URL stream tidak valid. Gunakan alamat lengkap, misalnya http://192.168.1.10:8080/video.',
    };
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return {
      ok: false,
      message: 'Hanya URL dengan skema http:// atau https:// yang didukung.',
    };
  }

  if (!url.hostname) {
    return {
      ok: false,
      message:
        'URL stream tidak valid. Gunakan alamat lengkap, misalnya http://192.168.1.10:8080/video.',
    };
  }

  // The WHATWG parser tolerates stray characters by percent-encoding them into
  // the host (e.g. `cont oh` -> `cont%20oh`), which is never a real appliance.
  const hostForValidation = url.hostname.replace(/^\[|\]$/g, '');
  const isIpv6 = url.hostname.startsWith('[');
  const isValidHost = isIpv6
    ? /^[0-9a-fA-F:.]+$/.test(hostForValidation)
    : /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/.test(
        hostForValidation
      );

  if (!isValidHost) {
    return {
      ok: false,
      message:
        'URL stream tidak valid. Periksa alamat host/IP, misalnya http://192.168.1.10:8080/video.',
    };
  }

  return { ok: true, url };
}

const STREAM_API_KEY_PARAM = 'X-Api-Key';
const STREAM_API_KEY_PATTERN = /^[A-Za-z0-9._~-]+$/;

type StreamApiKeyParseResult =
  | { ok: true; value: string }
  | { ok: false; message: string };

function toSearchParams(value: string) {
  try {
    return new URL(value).searchParams;
  } catch {
    return null;
  }
}

function parseStreamApiKey(rawValue: string): StreamApiKeyParseResult {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    // Empty means "stream without API key"; WP-02 behaviour must stay intact.
    return { ok: true, value: '' };
  }

  if (!STREAM_API_KEY_PATTERN.test(trimmed)) {
    return {
      ok: false,
      message:
        'Token API hanya boleh berisi huruf, angka, dan karakter . _ ~ - tanpa spasi.',
    };
  }

  return { ok: true, value: trimmed };
}

// <video>/<img> cannot send custom headers, so the API key travels as a query
// parameter named after the appliance's X-Api-Key header.
function buildStreamMediaUrl(url: URL, apiKey: string) {
  const mediaUrl = new URL(url.href);

  if (apiKey) {
    mediaUrl.searchParams.set(STREAM_API_KEY_PARAM, apiKey);
  } else {
    mediaUrl.searchParams.delete(STREAM_API_KEY_PARAM);
  }

  return mediaUrl.href;
}

function redactStreamUrl(rawUrl: string) {
  try {
    const url = new URL(rawUrl);

    if (url.searchParams.has(STREAM_API_KEY_PARAM)) {
      url.searchParams.set(STREAM_API_KEY_PARAM, '***');
    }

    return url.href;
  } catch {
    return null;
  }
}

function hasStreamCredentials(url: URL) {
  return url.username.length > 0 || url.password.length > 0;
}

function getStreamFormat(streamUrl: string): CameraStreamFormat {
  try {
    const { pathname } = new URL(streamUrl);
    return /\.(mp4|webm|m3u8)$/i.test(pathname) ? 'video' : 'image';
  } catch {
    return 'image';
  }
}

function isHlsStream(streamUrl: string) {
  try {
    return /\.m3u8$/i.test(new URL(streamUrl).pathname);
  } catch {
    return false;
  }
}

function getStreamErrorMessage(streamUrl: string) {
  const baseMessage =
    'Media stream gagal dimuat. Periksa URL, koneksi, izin CORS/HTTPS, dan format media.';

  return isHlsStream(streamUrl)
    ? `${baseMessage} Browser ini mungkin tidak mendukung HLS (.m3u8) secara native.`
    : baseMessage;
}

function persistStreamUrl(url: URL, hasApiKey: boolean) {
  try {
    // Credential-bearing URLs and API-key sessions stay in memory only.
    if (hasStreamCredentials(url) || hasApiKey || url.searchParams.has(STREAM_API_KEY_PARAM)) {
      window.localStorage.removeItem(STREAM_URL_STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(STREAM_URL_STORAGE_KEY, url.href);
  } catch {
    // Persistence is optional; ignore browsers that block local storage.
  }
}

function MirrorToggle({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={onToggle}
      className={cn(
        'flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
        enabled
          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
          : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
      )}
    >
      <FlipHorizontal2 className="h-3.5 w-3.5" />
      Mirror {enabled ? 'Aktif' : 'Nonaktif'}
    </button>
  );
}

export function CameraFeed({
  currentDetection,
  isEmergencyStopped,
  conveyorSpeed,
  isPaused,
  onTogglePause,
}: CameraFeedProps) {
  const [sourceMode, setSourceMode] = useState<CameraSourceMode>('simulation');
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('user');
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [cameraDevices, setCameraDevices] = useState<CameraDeviceDescriptor[]>([]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMirrorEnabled, setIsMirrorEnabled] = useState(true);
  const [retryGeneration, setRetryGeneration] = useState(0);
  const [streamUrlInput, setStreamUrlInput] = useState('');
  const [activeStreamUrl, setActiveStreamUrl] = useState('');
  const [streamApiKeyInput, setStreamApiKeyInput] = useState('');
  const [activeStreamApiKey, setActiveStreamApiKey] = useState('');
  const [isStreamApiKeyVisible, setIsStreamApiKeyVisible] = useState(false);
  const [streamApiKeyError, setStreamApiKeyError] = useState<string | null>(null);
  const [streamInputError, setStreamInputError] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isStreamLoading, setIsStreamLoading] = useState(false);
  const [streamRetryGeneration, setStreamRetryGeneration] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraDevicesRef = useRef<CameraDeviceDescriptor[]>([]);
  const requestGenerationRef = useRef(0);

  const categoryMeta = currentDetection
    ? WASTE_CATEGORIES[currentDetection.category]
    : null;

  const streamFormat = activeStreamUrl ? getStreamFormat(activeStreamUrl) : null;

  // The API key only lives in memory; the media element receives it as a query
  // parameter because <video>/<img> cannot send custom request headers.
  const streamMediaUrl = activeStreamUrl
    ? buildStreamMediaUrl(new URL(activeStreamUrl), activeStreamApiKey)
    : '';

  const releaseActiveStream = useCallback(() => {
    stopMediaStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // A selected device overrides the facing shortcut in the constraints, so a
  // facing change must not restart the stream while a device is selected.
  // This keeps device-derived mirror defaults from triggering a second open.
  const facingForConstraints = selectedDeviceId ? null : facingMode;

  useEffect(() => {
    if (sourceMode !== 'on-device') {
      requestGenerationRef.current += 1;
      releaseActiveStream();
      setIsCameraActive(false);
      setCameraError(null);
      return;
    }

    const requestId = ++requestGenerationRef.current;
    let disposed = false;

    const openCamera = async () => {
      releaseActiveStream();
      setIsCameraActive(false);
      setCameraError(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Browser tidak mendukung akses kamera on-device.');
        return;
      }

      const baseConstraints = {
        width: { ideal: 1280 },
        height: { ideal: 720 },
      };

      try {
        let stream: MediaStream;
        if (selectedDeviceId) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              ...baseConstraints,
              deviceId: { exact: selectedDeviceId },
            },
            audio: false,
          });
        } else if (facingForConstraints === 'environment') {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: {
                ...baseConstraints,
                facingMode: { exact: 'environment' },
              },
              audio: false,
            });
          } catch (error) {
            if (!(error instanceof DOMException) || error.name !== 'OverconstrainedError') {
              throw error;
            }
            stream = await navigator.mediaDevices.getUserMedia({
              video: {
                ...baseConstraints,
                facingMode: { ideal: 'environment' },
              },
              audio: false,
            });
          }
        } else {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              ...baseConstraints,
              facingMode: 'user',
            },
            audio: false,
          });
        }

        if (disposed || requestId !== requestGenerationRef.current) {
          stopMediaStream(stream);
          return;
        }

        streamRef.current = stream;
        if (selectedDeviceId) {
          const selectedDevice = cameraDevicesRef.current.find(
            (device) => device.deviceId === selectedDeviceId
          );
          const activeFacingMode =
            stream.getVideoTracks()[0]?.getSettings().facingMode ??
            (selectedDevice ? inferFacingModeFromLabel(selectedDevice.label) : null);

          if (activeFacingMode === 'user' || activeFacingMode === 'environment') {
            setFacingMode(activeFacingMode);
            setIsMirrorEnabled(activeFacingMode === 'user');
          }
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        setIsCameraActive(true);

        if (navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          if (!disposed && requestId === requestGenerationRef.current) {
            const nextDevices = devices
              .filter((device) => device.kind === 'videoinput')
              .map((device, index) => ({
                deviceId: device.deviceId,
                groupId: device.groupId,
                label: device.label || `Kamera ${index + 1}`,
              }));
            cameraDevicesRef.current = nextDevices;
            setCameraDevices(nextDevices);
          }
        }
      } catch (error) {
        if (!disposed && requestId === requestGenerationRef.current) {
          releaseActiveStream();
          setIsCameraActive(false);
          setCameraError(getCameraErrorMessage(error));
        }
      }
    };

    void openCamera();

    return () => {
      disposed = true;
      requestGenerationRef.current += 1;
      releaseActiveStream();
    };
  }, [facingForConstraints, releaseActiveStream, retryGeneration, selectedDeviceId, sourceMode]);

  useEffect(() => {
    let storedUrl: string | null = null;
    try {
      storedUrl = window.localStorage.getItem(STREAM_URL_STORAGE_KEY);
    } catch {
      storedUrl = null;
    }

    if (!storedUrl) {
      return;
    }

    const storedParams = toSearchParams(storedUrl);
    const parsed = parseStreamUrl(storedUrl);
    if (
      !parsed.ok ||
      !storedParams ||
      hasStreamCredentials(parsed.url) ||
      storedParams.has(STREAM_API_KEY_PARAM) ||
      parsed.url.searchParams.has(STREAM_API_KEY_PARAM)
    ) {
      try {
        window.localStorage.removeItem(STREAM_URL_STORAGE_KEY);
      } catch {
        // Ignore storage failures.
      }
      return;
    }

    setStreamUrlInput(parsed.url.href);
    setActiveStreamUrl(parsed.url.href);
    // A restored URL never restores an API key; the operator must retype it.
    setStreamApiKeyInput('');
    setActiveStreamApiKey('');
  }, []);

  useEffect(() => {
    if (sourceMode !== 'stream') {
      setStreamInputError(null);
      setStreamError(null);
      setIsStreamLoading(false);
      return;
    }

    if (activeStreamUrl) {
      setStreamError(null);
      setIsStreamLoading(true);
    }
  }, [activeStreamUrl, sourceMode, streamRetryGeneration]);

  const handleStreamSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const apiKeyResult = parseStreamApiKey(streamApiKeyInput);
    if (!apiKeyResult.ok) {
      setStreamApiKeyError(apiKeyResult.message);
      return;
    }

    const parsed = parseStreamUrl(streamUrlInput);
    if (!parsed.ok) {
      setStreamInputError(parsed.message);
      return;
    }

    setStreamInputError(null);
    setStreamApiKeyError(null);
    setStreamError(null);
    setIsStreamLoading(true);
    setStreamUrlInput(parsed.url.href);
    setActiveStreamUrl(parsed.url.href);
    setActiveStreamApiKey(apiKeyResult.value);
    setStreamRetryGeneration((generation) => generation + 1);
    persistStreamUrl(parsed.url, Boolean(apiKeyResult.value));
  };

  const retryStream = () => {
    if (!activeStreamUrl) {
      return;
    }

    setStreamError(null);
    setIsStreamLoading(true);
    setStreamRetryGeneration((generation) => generation + 1);
  };

  const handleStreamLoad = () => {
    setStreamError(null);
    setIsStreamLoading(false);
  };

  const handleStreamError = () => {
    setIsStreamLoading(false);
    setStreamError(getStreamErrorMessage(activeStreamUrl));
    // Diagnostic only: the URL is redacted so the API key never reaches the console.
    const redactedUrl = redactStreamUrl(streamMediaUrl);
    if (redactedUrl) {
      console.warn('[CameraFeed] Gagal memuat media stream:', redactedUrl);
    }
  };

  const sourceStatusLabel =
    sourceMode === 'simulation'
      ? 'Simulasi'
      : sourceMode === 'on-device'
        ? 'On-device'
        : activeStreamUrl
          ? `Stream (${streamFormat === 'video' ? 'Video' : 'MJPEG/Gambar'})${
              activeStreamApiKey ? ' · Token' : ''
            }`
          : 'Stream (belum ada URL)';

  const selectFacingMode = (nextFacingMode: CameraFacingMode) => {
    setFacingMode(nextFacingMode);
    setSelectedDeviceId('');
    setIsMirrorEnabled(nextFacingMode === 'user');
  };

  const isRunning = conveyorSpeed > 0 && !isEmergencyStopped && !isPaused;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
      <div className="flex flex-col gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            <Camera className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-slate-800 dark:text-white">
            Kamera Pemilah
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{isPaused ? 'Lanjut' : 'Jeda'}</span>
          </button>

          <div
            role="group"
            aria-label="Pilih sumber kamera"
            className="flex max-w-full items-center overflow-x-auto bg-slate-200/70 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-medium"
          >
            {SOURCE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={sourceMode === option.value}
                onClick={() => setSourceMode(option.value)}
                className={cn(
                  'shrink-0 px-2.5 py-1 rounded-md transition-all',
                  sourceMode === option.value
                    ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {sourceMode === 'on-device' && (
        <div className="flex flex-col gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sm:flex-row sm:flex-wrap sm:items-end">
          <fieldset className="min-w-0">
            <legend className="mb-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Arah kamera
            </legend>
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['user', 'environment'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={!selectedDeviceId && facingMode === mode}
                  onClick={() => selectFacingMode(mode)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    !selectedDeviceId && facingMode === mode
                      ? 'bg-white text-slate-900 shadow-sm font-semibold dark:bg-slate-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  {mode === 'user' ? 'Depan' : 'Belakang'}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="min-w-0 flex-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Perangkat kamera
            <select
              value={selectedDeviceId}
              onChange={(event) => setSelectedDeviceId(event.target.value)}
              disabled={cameraDevices.length === 0}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">
                {cameraDevices.length === 0 ? 'Belum ada kamera terdeteksi' : 'Gunakan pilihan Depan/Belakang'}
              </option>
              {cameraDevices.map((device) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label}
                </option>
              ))}
            </select>
          </label>

          <MirrorToggle
            enabled={isMirrorEnabled}
            onToggle={() => setIsMirrorEnabled((enabled) => !enabled)}
          />
        </div>
      )}

      {sourceMode === 'stream' && (
        <form
          noValidate
          onSubmit={handleStreamSubmit}
          className="flex flex-col gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:flex-wrap sm:items-start"
        >
          <div className="min-w-0 flex-1">
            <label
              htmlFor="stream-url"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              URL stream
            </label>
            <input
              id="stream-url"
              type="url"
              inputMode="url"
              spellCheck={false}
              autoComplete="off"
              value={streamUrlInput}
              onChange={(event) => {
                setStreamUrlInput(event.target.value);
                if (streamInputError) {
                  setStreamInputError(null);
                }
              }}
              placeholder="192.168.1.10:8080/video"
              aria-invalid={Boolean(streamInputError)}
              aria-describedby="stream-url-help"
              className={cn(
                'mt-1 block w-full rounded-lg border bg-white px-3 py-1.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-100',
                streamInputError
                  ? 'border-rose-400 dark:border-rose-500'
                  : 'border-slate-300 dark:border-slate-700'
              )}
            />

            <label
              htmlFor="stream-api-key"
              className="mt-2 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Token API (opsional)
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                id="stream-api-key"
                type={isStreamApiKeyVisible ? 'text' : 'password'}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                value={streamApiKeyInput}
                onChange={(event) => {
                  setStreamApiKeyInput(event.target.value);
                  if (streamApiKeyError) {
                    setStreamApiKeyError(null);
                  }
                }}
                placeholder="Kosongkan bila stream tanpa autentikasi"
                aria-invalid={Boolean(streamApiKeyError)}
                aria-describedby="stream-api-key-help"
                className={cn(
                  'block w-full min-w-0 rounded-lg border bg-white px-3 py-1.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-100',
                  streamApiKeyError
                    ? 'border-rose-400 dark:border-rose-500'
                    : 'border-slate-300 dark:border-slate-700'
                )}
              />
              <button
                type="button"
                onClick={() => setIsStreamApiKeyVisible((visible) => !visible)}
                aria-pressed={isStreamApiKeyVisible}
                aria-label={
                  isStreamApiKeyVisible ? 'Sembunyikan token API' : 'Tampilkan token API'
                }
                className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {isStreamApiKeyVisible ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>

            {streamInputError && (
              <p
                role="alert"
                className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
              >
                {streamInputError}
              </p>
            )}
            {streamApiKeyError && (
              <p
                role="alert"
                className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
              >
                {streamApiKeyError}
              </p>
            )}
            <p
              id="stream-url-help"
              className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400"
            >
              Format .mp4, .webm, dan .m3u8 dirender sebagai video (HLS hanya pada browser
              dengan dukungan native); format lain dirender sebagai MJPEG/gambar. Stream HTTP
              dapat diblokir pada halaman HTTPS.
            </p>
            <p
              id="stream-api-key-help"
              className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400"
            >
              Token dikirim sebagai parameter <code>X-Api-Key</code> karena elemen video/gambar
              tidak dapat mengirim header kustom. Token hanya disimpan di memori sesi ini, tidak
              dipersist, dan hilang saat halaman dimuat ulang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:pt-5">
            <button
              type="submit"
              className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              <MonitorPlay className="h-3.5 w-3.5" />
              Terapkan
            </button>
            <button
              type="button"
              onClick={retryStream}
              disabled={!activeStreamUrl}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
            <MirrorToggle
              enabled={isMirrorEnabled}
              onToggle={() => setIsMirrorEnabled((enabled) => !enabled)}
            />
          </div>
        </form>
      )}

      <div className="relative w-full aspect-video bg-slate-100 dark:bg-slate-950 overflow-hidden select-none">
        {sourceMode === 'on-device' ? (
          <div className="relative w-full h-full flex items-center justify-center bg-slate-900">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                'w-full h-full object-cover',
                isMirrorEnabled && '-scale-x-100',
                !isCameraActive && 'hidden'
              )}
            />

            {cameraError && (
              <div className="p-4 text-center text-xs text-rose-200 max-w-sm flex flex-col items-center">
                <AlertCircle className="w-8 h-8 text-rose-400 mb-2" />
                <p className="font-semibold text-sm">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => setRetryGeneration((generation) => generation + 1)}
                  className="mt-3 flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Coba Lagi
                </button>
              </div>
            )}

            {!cameraError && !isCameraActive && (
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                Menghubungkan ke kamera on-device...
              </div>
            )}
          </div>
        ) : sourceMode === 'stream' ? (
          <div className="absolute inset-0 bg-slate-900">
            {activeStreamUrl && streamFormat === 'video' && (
              <video
                key={`stream-video-${streamRetryGeneration}-${activeStreamUrl}-${activeStreamApiKey}`}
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
                key={`stream-image-${streamRetryGeneration}-${activeStreamUrl}-${activeStreamApiKey}`}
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
                <p className="text-xs text-slate-400">
                  Masukkan URL stream pada panel di atas, lalu tekan Terapkan.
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
                  className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Coba Lagi
                </button>
              </div>
            )}

            {isStreamLoading && !streamError && activeStreamUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <RefreshCw className="h-5 w-5 animate-spin text-emerald-400" />
                <p className="text-xs text-slate-300">
                  Menghubungkan ke stream{' '}
                  {streamFormat === 'video' ? 'video' : 'MJPEG/gambar'}...
                </p>
                {streamFormat === 'video' && isHlsStream(activeStreamUrl) && (
                  <p className="text-[11px] text-slate-400">
                    HLS hanya berjalan pada browser dengan dukungan native.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col justify-between bg-slate-100 dark:bg-slate-950">
            <div className="h-3 bg-slate-200/80 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />
            <div className="relative flex-1 flex items-center justify-center">
              <div className="w-full h-32 sm:h-36 bg-slate-200/70 dark:bg-slate-900/80 border-y border-slate-300 dark:border-slate-800 relative flex items-center justify-center">
                <div
                  className={cn(
                    'absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,transparent_85%,rgba(15,23,42,0.06)_85%,rgba(15,23,42,0.06)_100%)] dark:bg-[linear-gradient(90deg,transparent_0%,transparent_85%,rgba(255,255,255,0.04)_85%,rgba(255,255,255,0.04)_100%)] bg-[length:40px_100%]',
                    isRunning && 'animate-conveyor'
                  )}
                />
                <span className="text-slate-400 dark:text-slate-600 text-xs font-semibold tracking-wider pointer-events-none">
                  {isRunning ? 'JALUR SAMPAH BERJALAN ➔' : isPaused ? 'SIMULASI DIJEDA' : 'JALUR BERHENTI'}
                </span>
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
                      style={{ border: `2px dashed ${categoryMeta?.color}` }}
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
              style={{ borderColor: categoryMeta?.color }}
            >
              <div
                className="absolute -top-7 left-0 flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold text-white shadow-sm whitespace-nowrap"
                style={{ backgroundColor: categoryMeta?.color }}
              >
                <WasteIcon category={currentDetection.category} className="w-3.5 h-3.5 text-white" />
                <span>{currentDetection.category} • {currentDetection.confidence}%</span>
              </div>
              <div className="absolute -bottom-6 left-0 px-2.5 py-0.5 rounded-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shadow-sm">
                {currentDetection.itemName}
              </div>
            </div>
          </div>
        )}

        {isEmergencyStopped && (
          <div className="absolute inset-0 bg-rose-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-20">
            <AlertCircle className="w-10 h-10 text-white mb-2" />
            <h3 className="text-lg font-bold text-white">Mesin Sedang Berhenti</h3>
            <p className="text-xs text-rose-100 max-w-xs mt-1">
              Tekan tombol &ldquo;Nyalakan Lagi&rdquo; di pojok kanan atas untuk melanjutkan.
            </p>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
        <span className="text-slate-500 dark:text-slate-400">
          Tampilan: {sourceStatusLabel}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500 dark:text-slate-400">Terdeteksi:</span>
          {currentDetection && !isEmergencyStopped ? (
            <span
              className={cn('font-bold px-2.5 py-0.5 rounded-full text-xs', categoryMeta?.lightTextClass)}
              style={{ backgroundColor: `${categoryMeta?.color}1a` }}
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
