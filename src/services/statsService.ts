import { apiFetch } from '@/lib/api';
import { WasteCategory } from '@/types';

export type StatsPeriod = 'today' | '24h' | '7d' | '30d' | 'all';

export interface CategoryStatDto {
  category: WasteCategory;
  count: number;
  percentage: number;
  average_confidence: number;
}

export interface StatsSummaryDto {
  period: string;
  since: string | null;
  until: string;
  total_objects: number;
  total_runs: number;
  average_confidence: number;
  throughput_per_hour: number;
  dominant_category: WasteCategory | null;
  dominant_percentage: number;
  categories: CategoryStatDto[];
}

export const statsService = {
  async getSummary(period: StatsPeriod): Promise<StatsSummaryDto> {
    return apiFetch<StatsSummaryDto>(`/api/v1/stats/summary?period=${period}`);
  },
};
