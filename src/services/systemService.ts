import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { apiFetch } from '@/lib/api';
import { formatDetectionTime, hexToRgba } from '@/lib/format';
import {
  ActuatorInfo,
  ActuatorState,
  BinAlertStatus,
  BinStatus,
  CameraSource,
  DetectionEvent,
  IpCameraInfo,
  IpCameraStatus,
  SystemMode,
  SystemState,
  SystemTelemetry,
  WasteCategory,
} from '@/types';

interface BoundingBoxDto {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectionDto {
  id: string;
  category: WasteCategory;
  english_name: string;
  confidence: number;
  created_at: string;
  bbox: BoundingBoxDto;
  item_name: string;
}

interface BinDto {
  category: WasteCategory;
  english_name: string;
  icon_name: string;
  color: string;
  servo_target_angle: number;
  capacity_percent: number;
  item_count: number;
  max_items: number;
  status: BinAlertStatus;
}

interface ActuatorDto {
  state: string;
  active_target_bin: WasteCategory | null;
  servo_angle: number;
  conveyor_speed: number;
  last_action_at: string | null;
  cycle_count: number;
}

interface TelemetryDto {
  is_online: boolean;
  latency_ms: number;
  fps: number;
  mode: SystemMode;
  is_emergency_stopped: boolean;
  total_sorted_today: number;
  throughput_per_hour: number;
  dominant_category: WasteCategory;
  dominant_percentage: number;
  uptime_seconds: number;
}

interface IpCameraDto {
  url: string | null;
  api_key_header: string;
  token_set: boolean;
  status: IpCameraStatus;
  error: string | null;
  last_frame_at: string | null;
}

export interface SystemSnapshotDto {
  mode: SystemMode;
  is_emergency_stopped: boolean;
  is_paused: boolean;
  conveyor_speed: number;
  camera_source: CameraSource;
  ip_camera: IpCameraDto;
  telemetry: TelemetryDto;
  bins: BinDto[];
  actuator: ActuatorDto;
  current_detection: DetectionDto | null;
}

const ACTUATOR_STATES: ActuatorState[] = [
  'Standby',
  'Diverting to Bin: Kaca',
  'Diverting to Bin: Kardus',
  'Diverting to Bin: Kertas',
  'Diverting to Bin: Logam',
  'Diverting to Bin: Organik',
  'Diverting to Bin: Plastik',
  'Idle',
  'Emergency Stopped',
];

function toActuatorState(value: string): ActuatorState {
  return ACTUATOR_STATES.includes(value as ActuatorState)
    ? (value as ActuatorState)
    : 'Standby';
}

export function toDetectionEvent(dto: DetectionDto): DetectionEvent {
  return {
    id: dto.id,
    category: dto.category,
    englishName: dto.english_name,
    confidence: Math.round(dto.confidence),
    timestamp: formatDetectionTime(dto.created_at),
    bbox: dto.bbox,
    itemName: dto.item_name || dto.english_name,
  };
}

function toBin(dto: BinDto): BinStatus {
  const meta = WASTE_CATEGORIES[dto.category];
  const color = dto.color || meta?.color || '#10b981';
  return {
    id: dto.category,
    name: dto.category,
    englishName: dto.english_name,
    iconName: dto.icon_name,
    capacityPercent: dto.capacity_percent,
    itemCount: dto.item_count,
    maxItems: dto.max_items,
    servoTargetAngle: dto.servo_target_angle,
    status: dto.status,
    color,
    bgRgba: hexToRgba(color, 0.12),
    borderColor: hexToRgba(color, 0.35),
  };
}

function toActuator(dto: ActuatorDto): ActuatorInfo {
  return {
    state: toActuatorState(dto.state),
    activeTargetBin: dto.active_target_bin,
    servoAngle: dto.servo_angle,
    conveyorSpeed: dto.conveyor_speed,
    lastActionTimestamp: dto.last_action_at ? formatDetectionTime(dto.last_action_at) : '',
    cycleCount: dto.cycle_count,
  };
}

function toTelemetry(dto: TelemetryDto): SystemTelemetry {
  return {
    isOnline: dto.is_online,
    latencyMs: dto.latency_ms,
    fps: dto.fps,
    mode: dto.mode,
    isEmergencyStopped: dto.is_emergency_stopped,
    totalSortedToday: dto.total_sorted_today,
    throughputPerHour: dto.throughput_per_hour,
    dominantCategory: dto.dominant_category,
    dominantPercentage: dto.dominant_percentage,
    uptimeSeconds: dto.uptime_seconds,
  };
}

function toIpCamera(dto: IpCameraDto): IpCameraInfo {
  return {
    url: dto.url,
    apiKeyHeader: dto.api_key_header,
    tokenSet: dto.token_set,
    status: dto.status,
    error: dto.error,
    lastFrameAt: dto.last_frame_at,
  };
}

export function toSystemState(dto: SystemSnapshotDto): SystemState {
  return {
    mode: dto.mode,
    isEmergencyStopped: dto.is_emergency_stopped,
    isPaused: dto.is_paused,
    conveyorSpeed: dto.conveyor_speed,
    cameraSource: dto.camera_source,
    ipCamera: toIpCamera(dto.ip_camera),
    telemetry: toTelemetry(dto.telemetry),
    bins: dto.bins.map(toBin),
    actuator: toActuator(dto.actuator),
    currentDetection: dto.current_detection
      ? toDetectionEvent(dto.current_detection)
      : null,
  };
}

export const systemService = {
  async getState(): Promise<SystemState> {
    return toSystemState(await apiFetch<SystemSnapshotDto>('/api/v1/system'));
  },

  async setMode(mode: SystemMode): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/mode', {
        method: 'POST',
        body: JSON.stringify({ mode }),
      })
    );
  },

  async toggleMode(): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/mode/toggle', { method: 'POST' })
    );
  },

  async emergencyStop(): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/emergency-stop', { method: 'POST' })
    );
  },

  async resetEmergency(): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/emergency-reset', { method: 'POST' })
    );
  },

  async togglePause(): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/pause/toggle', { method: 'POST' })
    );
  },

  async setConveyorSpeed(speed: number): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/conveyor-speed', {
        method: 'POST',
        body: JSON.stringify({ speed }),
      })
    );
  },

  async setCameraSource(cameraSource: CameraSource): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/camera-source', {
        method: 'POST',
        body: JSON.stringify({ camera_source: cameraSource }),
      })
    );
  },

  async configureIpCamera(url: string, apiKey?: string): Promise<SystemState> {
    const body: { url: string; api_key?: string } = { url };
    if (apiKey !== undefined) body.api_key = apiKey;
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/ip-camera', {
        method: 'POST',
        body: JSON.stringify(body),
      })
    );
  },

  async setArmAngle(category: WasteCategory, angle: number): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>(
        `/api/v1/system/arm-angle/${encodeURIComponent(category)}`,
        {
          method: 'POST',
          body: JSON.stringify({ angle }),
        }
      )
    );
  },

  async resetArmAngle(category: WasteCategory): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>(
        `/api/v1/system/arm-angle/${encodeURIComponent(category)}/reset`,
        { method: 'POST' }
      )
    );
  },

  async emptyBin(category: WasteCategory): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>(
        `/api/v1/system/bins/${encodeURIComponent(category)}/empty`,
        { method: 'POST' }
      )
    );
  },

  async manualTrigger(category: WasteCategory): Promise<SystemState> {
    return toSystemState(
      await apiFetch<SystemSnapshotDto>('/api/v1/system/manual', {
        method: 'POST',
        body: JSON.stringify({ category }),
      })
    );
  },

  async verifyAdminPin(pin: string): Promise<boolean> {
    const result = await apiFetch<{ valid: boolean }>('/api/v1/auth/admin-pin', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });
    return result.valid;
  },
};
