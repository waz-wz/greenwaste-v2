'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { WS_BASE_URL } from '@/lib/api';
import { DetectionDto, toDetectionEvent } from '@/services/systemService';
import { DetectionEvent } from '@/types';

export type DetectionSocketStatus = 'connecting' | 'open' | 'closed';

interface DetectionMessage {
  type: 'ready' | 'detection' | 'pong' | 'error';
  data?: {
    id: string;
    created_at: string;
    detections: DetectionDto[];
  };
  error?: { code?: string; message?: string };
}

export function useDetectionSocket(
  onDetection: (event: DetectionEvent) => void,
  enabled = true
) {
  const [status, setStatus] = useState<DetectionSocketStatus>('connecting');
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const callbackRef = useRef(onDetection);
  const unmountedRef = useRef(false);

  useEffect(() => {
    callbackRef.current = onDetection;
  }, [onDetection]);

  useEffect(() => {
    if (!enabled) {
      setStatus('closed');
      setError(null);
      return;
    }

    unmountedRef.current = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (unmountedRef.current) return;
      setStatus('connecting');
      const socket = new WebSocket(`${WS_BASE_URL}/ws/detections?save=true`);
      socketRef.current = socket;

      socket.onopen = () => {
        setStatus('open');
        setError(null);
      };

      socket.onmessage = (message) => {
        try {
          const payload = JSON.parse(String(message.data)) as DetectionMessage;
          if (payload.type === 'error') {
            setError(payload.error?.message ?? 'Inference gagal.');
            return;
          }
          if (payload.type !== 'detection' || !payload.data) return;
          const best = payload.data.detections?.[0];
          if (!best) return;
          callbackRef.current(toDetectionEvent(best));
        } catch {
          setError('Pesan kamera tidak valid.');
        }
      };

      socket.onerror = () => {
        setError('Koneksi kamera ke server terputus.');
      };

      socket.onclose = () => {
        socketRef.current = null;
        if (unmountedRef.current) return;
        setStatus('closed');
        retryTimer = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      unmountedRef.current = true;
      if (retryTimer) clearTimeout(retryTimer);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [enabled]);

  const sendFrame = useCallback((frame: Blob): boolean => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    if (socket.bufferedAmount > 1_500_000) return false;
    socket.send(frame);
    return true;
  }, []);

  return { status, error, sendFrame };
}
