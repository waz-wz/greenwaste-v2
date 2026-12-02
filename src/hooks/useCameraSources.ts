'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CameraDeviceDescriptor,
  CameraFacingMode,
  CameraSourceMode,
  CameraStreamFormat,
} from '@/types';

const STREAM_URL_STORAGE_KEY = 'greenwaste-camera-stream-url';
const STREAM_API_KEY_PARAM = 'X-Api-Key';

type StreamUrlParseResult =
  | { ok: true; url: URL }
  | { ok: false; message: string };

type ApiKeyParseResult = { ok: true; value: string } | { ok: false; message: string };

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

function parseStreamUrl(rawValue: string): StreamUrlParseResult {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return { ok: false, message: 'URL stream wajib diisi.' };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      ok: false,
      message: 'Format URL tidak valid. Sertakan protokol lengkap, misalnya http://192.168.1.10:8080/video.',
    };
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, message: 'URL harus menggunakan protokol http:// atau https://.' };
  }

  return { ok: true, url };
}

function parseStreamApiKey(rawValue: string): ApiKeyParseResult {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return { ok: true, value: '' };
  }

  if (/[\s&?#]/.test(trimmed)) {
    return {
      ok: false,
      message: 'Token tidak boleh mengandung spasi atau karakter & ? #.',
    };
  }

  return { ok: true, value: trimmed };
}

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

function toSearchParams(raw: string) {
  const parsed = parseStreamUrl(raw);
  return parsed.ok ? parsed.url.searchParams : null;
}

export interface UseCameraSourcesOptions {
  /**
   * `usb` memakai getUserMedia dengan filter label perangkat eksternal.
   * `on-device` memakai kamera internal (facing mode).
   */
  initialSource?: CameraSourceMode;
}

/**
 * Seluruh logika sumber kamera: simulasi, kamera internal, kamera USB
 * (getUserMedia + deviceId), dan stream HTTP (MJPEG/gambar/HLS).
 *
 * Catatan teknis: kamera USB UVC dibuka lewat getUserMedia, bukan WebUSB.
 * Browser tidak menyediakan jalur WebUSB generik untuk UVC, sehingga
 * "USB" di sini berarti perangkat videoinput eksternal yang dipilih manual.
 *
 * `usb` dan `on-device` berbagi jalur getUserMedia yang sama. Bedanya ada di
 * UI: `usb` memaksa operator memilih perangkat (tidak memakai facingMode),
 * sedangkan `on-device` memakai facingMode kamera internal.
 */
export function useCameraSources({ initialSource = 'simulation' }: UseCameraSourcesOptions = {}) {
  const [sourceMode, setSourceMode] = useState<CameraSourceMode>(initialSource);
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
  const [streamApiKeyError, setStreamApiKeyError] = useState<string | null>(null);
  const [streamInputError, setStreamInputError] = useState<string | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isStreamLoading, setIsStreamLoading] = useState(false);
  const [streamRetryGeneration, setStreamRetryGeneration] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraDevicesRef = useRef<CameraDeviceDescriptor[]>([]);
  const requestGenerationRef = useRef(0);

  const streamFormat = activeStreamUrl ? getStreamFormat(activeStreamUrl) : null;

  // The API key only lives in memory; the media element receives it as a query
  // parameter because <video>/<img> cannot send custom request headers.
  const streamMediaUrl = activeStreamUrl
    ? buildStreamMediaUrl(new URL(activeStreamUrl), activeStreamApiKey)
    : '';

  const isDeviceSource = sourceMode === 'on-device' || sourceMode === 'usb';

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
    if (!isDeviceSource) {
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
        audio: false,
        video: selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : facingForConstraints
            ? { facingMode: { ideal: facingForConstraints } }
            : true,
      } as MediaStreamConstraints;

      try {
        const stream = await navigator.mediaDevices.getUserMedia(baseConstraints);

        if (disposed || requestId !== requestGenerationRef.current) {
          stopMediaStream(stream);
          return;
        }

        streamRef.current = stream;

        const trackedFacing =
          stream.getVideoTracks()[0]?.getSettings().facingMode ??
          (selectedDeviceId
            ? inferFacingModeFromLabel(
                cameraDevicesRef.current.find((d) => d.deviceId === selectedDeviceId)?.label ?? ''
              )
            : null);

        if (trackedFacing === 'user' || trackedFacing === 'environment') {
          setFacingMode(trackedFacing);
          setIsMirrorEnabled(trackedFacing === 'user');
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
                label: device.label || `Kamera ${index + 1}`,
                groupId: device.groupId,
              }));
            cameraDevicesRef.current = nextDevices;
            setCameraDevices(nextDevices);
          }
        }
      } catch (error) {
        if (disposed || requestId !== requestGenerationRef.current) {
          return;
        }
        setCameraError(getCameraErrorMessage(error));
      }
    };

    void openCamera();

    return () => {
      disposed = true;
      releaseActiveStream();
    };
  }, [
    isDeviceSource,
    selectedDeviceId,
    facingForConstraints,
    retryGeneration,
    releaseActiveStream,
  ]);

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
      console.warn('[useCameraSources] Gagal memuat media stream:', redactedUrl);
    }
  };

  const selectFacingMode = (nextFacingMode: CameraFacingMode) => {
    setFacingMode(nextFacingMode);
    setSelectedDeviceId('');
    setIsMirrorEnabled(nextFacingMode === 'user');
  };

  const sourceStatusLabel = useMemo(() => {
    if (sourceMode === 'simulation') {
      return 'Simulasi';
    }
    if (sourceMode === 'on-device') {
      return 'On-device';
    }
    if (sourceMode === 'usb') {
      const selected = cameraDevices.find((device) => device.deviceId === selectedDeviceId);
      return selected ? `USB · ${selected.label}` : 'USB (pilih perangkat)';
    }
    return activeStreamUrl
      ? `Stream (${streamFormat === 'video' ? 'Video' : 'MJPEG/Gambar'})`
      : 'Stream (belum ada URL)';
  }, [sourceMode, cameraDevices, selectedDeviceId, activeStreamUrl, streamFormat]);

  return {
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
    retryCamera: () => setRetryGeneration((generation) => generation + 1),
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
  };
}
