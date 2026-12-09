'use client';

import React, { useState, useEffect } from 'react';
import {
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { BinStatus } from '@/types';
import { WASTE_CATEGORIES } from '@/constants/wasteConfig';
import { useTheme } from '@/hooks/useTheme';

interface CompositionChartsProps {
  bins: BinStatus[];
}

export function CompositionCharts({ bins }: CompositionChartsProps) {
  // Warna chart mengikuti satu sumber state tema (context), bukan prop turunan.
  const { isDark } = useTheme();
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
              Jumlah:{' '}
              <strong className="text-slate-900 dark:text-white">
                {data.items} sampah
              </strong>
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
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
          <BarChart3 className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Grafik Jenis Sampah
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Perbandingan jumlah dan persentase sampah yang sudah dipilah
          </p>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="w-full h-64 mt-3">
        {!mounted ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
            Memuat grafik...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 24, right: 12, left: -16, bottom: 4 }}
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
              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  fill: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.04)',
                }}
              />
              <Bar dataKey="items" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`bar-${index}`} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="percentage"
                  position="top"
                  formatter={(value: unknown) => `${value ?? 0}%`}
                  fill={isDark ? '#e2e8f0' : '#334155'}
                  fontSize={12}
                  fontWeight={700}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
