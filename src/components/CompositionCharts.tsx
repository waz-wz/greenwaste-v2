'use client';

import React, { useState, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { PieChart as PieIcon, BarChart3 } from 'lucide-react';
import { BinStatus } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { cn } from '@/lib/utils';

interface CompositionChartsProps {
  bins: BinStatus[];
  isDark?: boolean;
}

export function CompositionCharts({ bins, isDark = false }: CompositionChartsProps) {
  const [chartType, setChartType] = useState<'donut' | 'bar'>('donut');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = bins.reduce((acc, curr) => acc + curr.itemCount, 0);

  const chartData = bins.map((bin) => {
    const meta = WASTE_CATEGORIES[bin.id];
    const percentage =
      totalItems > 0 ? Number(((bin.itemCount / totalItems) * 100).toFixed(1)) : 0;

    return {
      name: bin.name,
      items: bin.itemCount,
      percentage,
      color: meta.color,
      lightTextClass: meta.lightTextClass,
    };
  });

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{
      payload: {
        name: string;
        items: number;
        percentage: number;
        color: string;
        lightTextClass: string;
      };
    }>;
  }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-lg text-xs">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: data.color }}
            />
            <span className="font-bold text-slate-900 dark:text-white">
              {data.name}
            </span>
          </div>
          <div className="space-y-0.5 text-slate-600 dark:text-slate-300 text-xs">
            <div>
              Jumlah: <strong className="text-slate-900 dark:text-white">{data.items} sampah</strong>
            </div>
            <div>
              Bagian:{' '}
              <strong className={data.lightTextClass}>{data.percentage}%</strong>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col justify-between transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Grafik Jenis Sampah
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Perbandingan jumlah sampah yang sudah dipilah
          </p>
        </div>

        {/* Toggle Chart Type */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setChartType('donut')}
            className={cn(
              'flex items-center gap-1 px-2.5 py-1 rounded-md transition-all font-medium',
              chartType === 'donut'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            )}
          >
            <PieIcon className="w-3.5 h-3.5" />
            <span>Lingkaran</span>
          </button>
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={cn(
              'flex items-center gap-1 px-2.5 py-1 rounded-md transition-all font-medium',
              chartType === 'bar'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
            )}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Batang</span>
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="w-full h-56 my-2">
        {!mounted ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
            Memuat grafik...
          </div>
        ) : chartType === 'donut' ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={3}
                dataKey="items"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke={isDark ? '#0f172a' : '#ffffff'}
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                stroke={isDark ? '#94a3b8' : '#64748b'}
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: isDark ? '#334155' : '#e2e8f0' }}
              />
              <YAxis
                stroke={isDark ? '#94a3b8' : '#64748b'}
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: isDark ? '#334155' : '#e2e8f0' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="items" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Clean Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        {chartData.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs"
          >
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-slate-700 dark:text-slate-200 font-semibold truncate">
              {entry.name}
            </span>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] ml-auto">
              {entry.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
