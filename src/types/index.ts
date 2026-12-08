export type WasteCategory =
  | 'Kaca'
  | 'Kardus'
  | 'Kertas'
  | 'Logam'
  | 'Organik'
  | 'Plastik';

export type BinAlertStatus = 'Masih Muat' | 'Hampir Penuh' | 'Penuh!';

export type SystemMode = 'AUTO' | 'MANUAL';

export type CameraSource = 'simulation' | 'webcam' | 'ipcam';

export type IpCameraStatus = 'idle' | 'connecting' | 'online' | 'error';

export interface IpCameraInfo {
  url: string | null;
  apiKeyHeader: string;
  tokenSet: boolean;
  status: IpCameraStatus;
  error: string | null;
  lastFrameAt: string | null;
}

/** Sumber kamera lokal untuk konsol V1 lama (/monitor/v1). */
export type CameraSourceMode = 'simulation' | 'on-device' | 'usb' | 'stream';

export type CameraFacingMode = 'user' | 'environment';

export type CameraStreamFormat = 'video' | 'image';

export interface CameraDeviceDescriptor {
  deviceId: string;
  label: string;
  groupId: string;
}

export interface BoundingBox {
  x: number;      // percentage (0-100)
  y: number;      // percentage (0-100)
  width: number;  // percentage (0-100)
  height: number; // percentage (0-100)
}

export interface DetectionEvent {
  id: string;
  category: WasteCategory;
  englishName: string;
  confidence: number; // 0 - 100
  timestamp: string;
  bbox: BoundingBox;
  itemName: string;
}

export interface BinStatus {
  id: WasteCategory;
  name: string;
  englishName: string;
  iconName: string;
  capacityPercent: number; // 0 - 100
  itemCount: number;
  maxItems: number;
  servoTargetAngle: number; // -75 to 75 deg
  status: BinAlertStatus;
  color: string;
  bgRgba: string;
  borderColor: string;
}

export type ActuatorState =
  | 'Standby'
  | 'Diverting to Bin: Kaca'
  | 'Diverting to Bin: Kardus'
  | 'Diverting to Bin: Kertas'
  | 'Diverting to Bin: Logam'
  | 'Diverting to Bin: Organik'
  | 'Diverting to Bin: Plastik'
  | 'Idle'
  | 'Emergency Stopped';

export interface ActuatorInfo {
  state: ActuatorState;
  activeTargetBin: WasteCategory | null;
  servoAngle: number; // -75 to 75 deg
  conveyorSpeed: number; // cm/s
  lastActionTimestamp: string;
  cycleCount: number;
}

export interface SystemTelemetry {
  isOnline: boolean;
  latencyMs: number;
  fps: number;
  mode: SystemMode;
  isEmergencyStopped: boolean;
  totalSortedToday: number;
  throughputPerHour: number;
  dominantCategory: WasteCategory;
  dominantPercentage: number;
  uptimeSeconds: number;
}

export interface AdminReply {
  message: string;
  repliedAt: string;
}

export interface ReviewEntry {
  id: string;
  name: string;
  rating: number; // 1 - 5
  message: string;
  createdAt: string;
  adminReply?: AdminReply;
}

export interface SystemState {
  mode: SystemMode;
  isEmergencyStopped: boolean;
  isPaused: boolean;
  conveyorSpeed: number;
  cameraSource: CameraSource;
  ipCamera: IpCameraInfo;
  telemetry: SystemTelemetry;
  bins: BinStatus[];
  actuator: ActuatorInfo;
  currentDetection: DetectionEvent | null;
}
