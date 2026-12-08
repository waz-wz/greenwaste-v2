'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_BINS } from '@/constants/wasteConfig';
import { errorMessage } from '@/lib/api';
import { systemService } from '@/services/systemService';
import {
  ActuatorInfo,
  BinStatus,
  CameraSource,
  DetectionEvent,
  SystemMode,
  SystemState,
  SystemTelemetry,
  WasteCategory,
} from '@/types';

const POLL_INTERVAL_MS = 1500;

const EMPTY_BINS: BinStatus[] = INITIAL_BINS.map((bin) => ({
  ...bin,
  capacityPercent: 0,
  itemCount: 0,
  status: 'Masih Muat',
}));

const FALLBACK_TELEMETRY: SystemTelemetry = {
  isOnline: false,
  latencyMs: 0,
  fps: 0,
  mode: 'AUTO',
  isEmergencyStopped: false,
  totalSortedToday: 0,
  throughputPerHour: 0,
  dominantCategory: 'Plastik',
  dominantPercentage: 0,
  uptimeSeconds: 0,
};

const FALLBACK_ACTUATOR: ActuatorInfo = {
  state: 'Standby',
  activeTargetBin: null,
  servoAngle: 0,
  conveyorSpeed: 25,
  lastActionTimestamp: '',
  cycleCount: 0,
};

const FALLBACK_STATE: SystemState = {
  mode: 'AUTO',
  isEmergencyStopped: false,
  isPaused: false,
  conveyorSpeed: 25,
  cameraSource: 'simulation',
  ipCamera: {
    url: null,
    apiKeyHeader: 'X-Api-Key',
    tokenSet: false,
    status: 'idle',
    error: null,
    lastFrameAt: null,
  },
  telemetry: FALLBACK_TELEMETRY,
  bins: EMPTY_BINS,
  actuator: FALLBACK_ACTUATOR,
  currentDetection: null,
};

export function useWasteSystem() {
  const [state, setState] = useState<SystemState>(FALLBACK_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const speedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const angleTimersRef = useRef<Partial<Record<WasteCategory, ReturnType<typeof setTimeout>>>>({});

  const refresh = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const next = await systemService.getState();
      if (!mountedRef.current) return;
      setState(next);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorMessage(err, 'Tidak dapat terhubung ke server GreenWaste.'));
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    const timer = setInterval(() => {
      void refresh();
    }, POLL_INTERVAL_MS);

    return () => {
      mountedRef.current = false;
      clearInterval(timer);
      if (speedTimerRef.current) clearTimeout(speedTimerRef.current);
      Object.values(angleTimersRef.current).forEach((angleTimer) => {
        if (angleTimer) clearTimeout(angleTimer);
      });
      angleTimersRef.current = {};
    };
  }, [refresh]);

  const run = useCallback(async (action: () => Promise<SystemState>) => {
    try {
      const next = await action();
      if (!mountedRef.current) return;
      setState(next);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorMessage(err, 'Perintah gagal dikirim ke mesin.'));
    }
  }, []);

  const toggleMode = useCallback(() => {
    void run(() => systemService.toggleMode());
  }, [run]);

  const setMode = useCallback(
    (mode: SystemMode) => {
      void run(() => systemService.setMode(mode));
    },
    [run]
  );

  const triggerEmergencyStop = useCallback(() => {
    void run(() => systemService.emergencyStop());
  }, [run]);

  const resetEmergencyStop = useCallback(() => {
    void run(() => systemService.resetEmergency());
  }, [run]);

  const togglePause = useCallback(() => {
    void run(() => systemService.togglePause());
  }, [run]);

  const setConveyorSpeed = useCallback((speed: number) => {
    const clamped = Math.max(0, Math.min(50, speed));
    setState((prev) => ({
      ...prev,
      conveyorSpeed: clamped,
      actuator: { ...prev.actuator, conveyorSpeed: clamped },
    }));

    if (speedTimerRef.current) clearTimeout(speedTimerRef.current);
    speedTimerRef.current = setTimeout(() => {
      void run(() => systemService.setConveyorSpeed(clamped));
    }, 200);
  }, [run]);

  const emptyBin = useCallback(
    (category: WasteCategory) => {
      void run(() => systemService.emptyBin(category));
    },
    [run]
  );

  const setCameraSource = useCallback(
    (source: CameraSource) => {
      setState((prev) => ({ ...prev, cameraSource: source }));
      void run(() => systemService.setCameraSource(source));
    },
    [run]
  );

  const configureIpCamera = useCallback(
    (url: string, apiKey?: string) => {
      void run(() => systemService.configureIpCamera(url, apiKey));
    },
    [run]
  );

  const setArmAngle = useCallback(
    (category: WasteCategory, angle: number) => {
      const clamped = Math.max(-75, Math.min(75, Math.round(angle)));
      setState((prev) => ({
        ...prev,
        bins: prev.bins.map((bin) =>
          bin.id === category ? { ...bin, servoTargetAngle: clamped } : bin
        ),
      }));

      const timers = angleTimersRef.current;
      if (timers[category]) clearTimeout(timers[category]);
      timers[category] = setTimeout(() => {
        void run(() => systemService.setArmAngle(category, clamped));
      }, 200);
    },
    [run]
  );

  const resetArmAngle = useCallback(
    (category: WasteCategory) => {
      const timers = angleTimersRef.current;
      if (timers[category]) {
        clearTimeout(timers[category]);
        delete timers[category];
      }
      void run(() => systemService.resetArmAngle(category));
    },
    [run]
  );

  const manualTriggerBin = useCallback(
    (category: WasteCategory) => {
      void run(() => systemService.manualTrigger(category));
    },
    [run]
  );

  const currentDetection: DetectionEvent | null = state.currentDetection;

  return {
    mode: state.mode,
    setMode,
    toggleMode,
    isEmergencyStopped: state.isEmergencyStopped,
    triggerEmergencyStop,
    resetEmergencyStop,
    isPaused: state.isPaused,
    togglePause,
    conveyorSpeed: state.conveyorSpeed,
    setConveyorSpeed,
    cameraSource: state.cameraSource,
    setCameraSource,
    ipCamera: state.ipCamera,
    configureIpCamera,
    setArmAngle,
    resetArmAngle,
    telemetry: state.telemetry,
    bins: state.bins,
    emptyBin,
    actuator: state.actuator,
    currentDetection,
    manualTriggerBin,
    isLoading,
    error,
    refresh,
  };
}
