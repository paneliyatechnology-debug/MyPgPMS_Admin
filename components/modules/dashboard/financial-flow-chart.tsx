'use client';

import React, { useEffect, useRef } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
} from 'chart.js';
import { MonthlyRevenuePoint } from '@/types/dashboard';
import { formatCurrency } from '@/lib/date-utils';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip
);

interface FinancialFlowChartProps {
  data: MonthlyRevenuePoint[];
}

export const FinancialFlowChart: React.FC<FinancialFlowChartProps> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 240);
    gradient.addColorStop(0, 'rgba(23, 92, 70, 0.22)');
    gradient.addColorStop(1, 'rgba(23, 92, 70, 0.0)');

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map((d) => d.month),
        datasets: [
          {
            label: 'Gross Revenue',
            data: data.map((d) => d.revenue),
            borderColor: '#175c46',
            borderWidth: 2.5,
            backgroundColor: gradient,
            fill: true,
            tension: 0.42,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#175c46',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Owner Payouts',
            data: data.map((d) => d.payouts),
            borderColor: '#10b981',
            borderWidth: 2,
            borderDash: [5, 4],
            backgroundColor: 'transparent',
            fill: false,
            tension: 0.42,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#10b981',
            pointBorderWidth: 2,
            pointRadius: 3.5,
            pointHoverRadius: 5.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: '#111827',
            titleColor: '#f9fafb',
            bodyColor: '#e5e7eb',
            padding: 10,
            cornerRadius: 10,
            displayColors: true,
            callbacks: {
              label: (context) => {
                const value = Number(context.parsed.y ?? 0);
                return ` ${context.dataset.label}: ${formatCurrency(value)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            border: {
              display: false,
            },
            ticks: {
              color: '#6b7280',
              font: {
                size: 12,
                weight: 500,
              },
              padding: 8,
            },
          },
          y: {
            beginAtZero: true,
            border: {
              display: false,
            },
            grid: {
              color: '#f3f4f6',
            },
            ticks: {
              color: '#9ca3af',
              font: {
                size: 11,
              },
              maxTicksLimit: 5,
              padding: 10,
              callback: (val) => {
                const num = Number(val);
                if (num >= 100000) return `₹${(num / 100000).toFixed(num % 100000 === 0 ? 0 : 1)}L`;
                if (num >= 1000) return `₹${Math.round(num / 1000)}K`;
                return `₹${num}`;
              },
            },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [data]);

  return (
    <div className="relative h-60 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
};
