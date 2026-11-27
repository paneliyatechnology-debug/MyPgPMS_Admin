'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import {
  Chart,
  DoughnutController,
  ArcElement,
  Tooltip,
} from 'chart.js';
import { PgTypeDistribution } from '@/types/dashboard';

Chart.register(DoughnutController, ArcElement, Tooltip);

interface PgDistributionChartProps {
  distribution: PgTypeDistribution;
}

export const PgDistributionChart: React.FC<PgDistributionChartProps> = ({ distribution }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const items = useMemo(() => {
    const base = [
      { label: 'Co-ed', count: distribution.coed, color: '#175c46' },
      { label: 'Boys', count: distribution.boys, color: '#2563eb' },
      { label: 'Girls', count: distribution.girls, color: '#d97706' },
    ];
    if ((distribution.other ?? 0) > 0) {
      base.push({ label: 'Other', count: distribution.other ?? 0, color: '#dc2626' });
    }
    return base;
  }, [distribution.coed, distribution.boys, distribution.girls, distribution.other]);

  const total = items.reduce((sum, item) => sum + item.count, 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: items.map((i) => i.label),
        datasets: [
          {
            data: total > 0 ? items.map((i) => i.count) : [1],
            backgroundColor: total > 0 ? items.map((i) => i.color) : ['#e5e7eb'],
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            enabled: total > 0,
            backgroundColor: '#111827',
            titleColor: '#f9fafb',
            bodyColor: '#e5e7eb',
            padding: 10,
            cornerRadius: 10,
            callbacks: {
              label: (context) => {
                const value = Number(context.parsed ?? 0);
                const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                return ` ${context.label}: ${value} (${pct}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [items, total]);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 py-4">
      <div className="relative w-44 h-44 shrink-0">
        <canvas ref={canvasRef} />
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold text-gray-900 tracking-tight leading-none">
            {total}
          </span>
          <span className="text-xs font-medium text-gray-400 mt-1">Total PGs</span>
        </div>
      </div>

      <div className="space-y-3 min-w-[140px]">
        {items.map((item) => {
          const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
          return (
            <div key={item.label} className="flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-gray-700 font-medium">{item.label}</span>
              </div>
              <div className="text-right tabular-nums">
                <span className="font-bold text-gray-900">{item.count}</span>{' '}
                <span className="text-gray-400 text-xs">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
