import { WasteCategory, BinStatus, BinAlertStatus } from '@/types';

export interface CategoryMetadata {
  id: WasteCategory;
  name: string;
  englishName: string;
  color: string;
  lightTextClass: string;
  servoTargetAngle: number;
  sampleItems: { name: string }[];
}

export function getBinAlertStatus(capacityPercent: number): BinAlertStatus {
  if (capacityPercent >= 90) return 'Penuh!';
  if (capacityPercent >= 75) return 'Hampir Penuh';
  return 'Masih Muat';
}

export const WASTE_CATEGORIES: Record<WasteCategory, CategoryMetadata> = {
  Kaca: {
    id: 'Kaca',
    name: 'Kaca',
    englishName: 'Glass',
    color: '#06b6d4', // cyan-500
    lightTextClass: 'text-cyan-700 dark:text-cyan-400',
    servoTargetAngle: -60,
    sampleItems: [
      { name: 'Botol Sirup Kaca' },
      { name: 'Gelas Kaca Bening' },
      { name: 'Toples Selai Kaca' },
      { name: 'Botol Parfum Kaca' },
    ],
  },
  Kardus: {
    id: 'Kardus',
    name: 'Kardus',
    englishName: 'Cardboard',
    color: '#d97706', // amber-700 / orange-600
    lightTextClass: 'text-amber-700 dark:text-amber-400',
    servoTargetAngle: -35,
    sampleItems: [
      { name: 'Kardus Paket Belanja' },
      { name: 'Kotak Makanan Kardus' },
      { name: 'Karton Kemasan' },
      { name: 'Lembaran Kardus' },
    ],
  },
  Kertas: {
    id: 'Kertas',
    name: 'Kertas',
    englishName: 'Paper',
    color: '#0ea5e9', // sky-500
    lightTextClass: 'text-sky-700 dark:text-sky-400',
    servoTargetAngle: -10,
    sampleItems: [
      { name: 'Kertas HVS Bekas' },
      { name: 'Majalah Lama' },
      { name: 'Koran Bekas' },
      { name: 'Amplop Cokelat' },
    ],
  },
  Logam: {
    id: 'Logam',
    name: 'Logam',
    englishName: 'Metal',
    color: '#64748b', // slate-500
    lightTextClass: 'text-slate-700 dark:text-slate-300',
    servoTargetAngle: 15,
    sampleItems: [
      { name: 'Kaleng Minuman' },
      { name: 'Kaleng Biskuit' },
      { name: 'Tutup Botol Logam' },
      { name: 'Kaleng Sarden' },
    ],
  },
  Organik: {
    id: 'Organik',
    name: 'Organik',
    englishName: 'Organic',
    color: '#10b981', // emerald-500
    lightTextClass: 'text-emerald-700 dark:text-emerald-400',
    servoTargetAngle: 40,
    sampleItems: [
      { name: 'Kulit Pisang' },
      { name: 'Sisa Buah' },
      { name: 'Daun & Ranting' },
      { name: 'Sisa Sayuran' },
    ],
  },
  Plastik: {
    id: 'Plastik',
    name: 'Plastik',
    englishName: 'Plastic',
    color: '#f59e0b', // amber-500
    lightTextClass: 'text-amber-700 dark:text-amber-400',
    servoTargetAngle: 65,
    sampleItems: [
      { name: 'Botol Air Mineral' },
      { name: 'Gelas Plastik Minuman' },
      { name: 'Kantong Plastik' },
      { name: 'Wadah Makanan Plastik' },
    ],
  },
};

export const INITIAL_BINS: BinStatus[] = [
  {
    id: 'Kaca',
    name: 'Kaca',
    englishName: 'Glass',
    iconName: 'Wine',
    capacityPercent: 42,
    itemCount: 42,
    maxItems: 100,
    servoTargetAngle: -60,
    status: 'Masih Muat',
    color: '#06b6d4',
    bgRgba: 'rgba(6, 182, 212, 0.12)',
    borderColor: 'rgba(6, 182, 212, 0.35)',
  },
  {
    id: 'Kardus',
    name: 'Kardus',
    englishName: 'Cardboard',
    iconName: 'Box',
    capacityPercent: 58,
    itemCount: 58,
    maxItems: 100,
    servoTargetAngle: -35,
    status: 'Masih Muat',
    color: '#d97706',
    bgRgba: 'rgba(217, 119, 6, 0.12)',
    borderColor: 'rgba(217, 119, 6, 0.35)',
  },
  {
    id: 'Kertas',
    name: 'Kertas',
    englishName: 'Paper',
    iconName: 'FileText',
    capacityPercent: 82,
    itemCount: 123,
    maxItems: 150,
    servoTargetAngle: -10,
    status: 'Hampir Penuh',
    color: '#0ea5e9',
    bgRgba: 'rgba(14, 165, 233, 0.12)',
    borderColor: 'rgba(14, 165, 233, 0.35)',
  },
  {
    id: 'Logam',
    name: 'Logam',
    englishName: 'Metal',
    iconName: 'Shield',
    capacityPercent: 35,
    itemCount: 35,
    maxItems: 100,
    servoTargetAngle: 15,
    status: 'Masih Muat',
    color: '#64748b',
    bgRgba: 'rgba(100, 116, 139, 0.15)',
    borderColor: 'rgba(100, 116, 139, 0.35)',
  },
  {
    id: 'Organik',
    name: 'Organik',
    englishName: 'Organic',
    iconName: 'Sprout',
    capacityPercent: 48,
    itemCount: 72,
    maxItems: 150,
    servoTargetAngle: 40,
    status: 'Masih Muat',
    color: '#10b981',
    bgRgba: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  {
    id: 'Plastik',
    name: 'Plastik',
    englishName: 'Plastic',
    iconName: 'Recycle',
    capacityPercent: 92,
    itemCount: 184,
    maxItems: 200,
    servoTargetAngle: 65,
    status: 'Penuh!',
    color: '#f59e0b',
    bgRgba: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
];
