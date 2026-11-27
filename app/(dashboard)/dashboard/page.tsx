'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { dashboardService } from '@/services/dashboard.service';
import { auditService } from '@/services/audit.service';
import { PlatformStats, MonthlyRevenuePoint, PgTypeDistribution } from '@/types/dashboard';
import { AuditLog } from '@/types/audit';
import { formatCurrency, formatDateTime } from '@/lib/date-utils';
import { BrandLoader } from '@/components/ui/brand-loader';
import { AuditDetailModal } from '@/components/modules/audits/audit-detail-modal';
import { FinancialFlowChart } from '@/components/modules/dashboard/financial-flow-chart';
import { PgDistributionChart } from '@/components/modules/dashboard/pg-distribution-chart';
import { PgFilterDropdown, usePgOptions } from '@/components/modules/properties/pg-filter-dropdown';

interface KpiCardItem {
  label: string;
  value: React.ReactNode;
  badgeText: string;
  badgeTone: 'emerald' | 'blue' | 'amber' | 'rose';
  subtext: string;
  iconBg: string;
  icon: React.ReactNode;
  href?: string;
}

const BADGE_STYLES: Record<KpiCardItem['badgeTone'], string> = {
  emerald: 'bg-emerald-50 text-emerald-700',
  blue: 'bg-blue-50 text-blue-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
};

const EMPTY_STATS: PlatformStats = {
  total_pgs: 0,
  active_pgs: 0,
  pending_pgs: 0,
  suspended_pgs: 0,
  inactive_pgs: 0,
  total_owners: 0,
  total_residents: 0,
  total_revenue: 0,
  revenue_growth_percentage: 0,
  revenue_trend: 'neutral',
  active_subscriptions: 0,
  total_rooms: 0,
  total_beds: 0,
  overall_occupancy_rate: 0,
};

export default function SuperAdminDashboardPage() {
  const { filterOptions: pgOptions } = usePgOptions();
  const [selectedPgId, setSelectedPgId] = useState<string>('all');
  const [stats, setStats] = useState<PlatformStats>(EMPTY_STATS);
  const [revenueTrends, setRevenueTrends] = useState<MonthlyRevenuePoint[]>([]);
  const [pgDistribution, setPgDistribution] = useState<PgTypeDistribution>({
    coed: 0,
    boys: 0,
    girls: 0,
    other: 0,
  });
  const [recentAudits, setRecentAudits] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAudit, setSelectedAudit] = useState<AuditLog | null>(null);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const pgFilter = selectedPgId !== 'all' ? selectedPgId : undefined;
    Promise.all([
      dashboardService.getPlatformOverview(pgFilter),
      auditService.getLogs({ pg_id: pgFilter, limit: 5 }),
    ])
      .then(([overview, auditRes]) => {
        if (!isMounted) return;
        setStats(overview.stats);
        setRevenueTrends(overview.revenueTrends || []);
        setPgDistribution(overview.pgDistribution);
        setRecentAudits(auditRes.logs.slice(0, 5));
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading dashboard overview:', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedPgId]);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <BrandLoader message="Loading platform overview..." />
      </div>
    );
  }

  const growthPct = stats.revenue_growth_percentage ?? 0;
  const growthBadgeText =
    growthPct > 0 ? `↑ ${growthPct}%` : growthPct < 0 ? `↓ ${Math.abs(growthPct)}%` : '0%';
  const growthTone: KpiCardItem['badgeTone'] =
    growthPct > 0 ? 'emerald' : growthPct < 0 ? 'rose' : 'blue';

  const kpiCards: KpiCardItem[] = [
    {
      label: 'Registered PGs',
      value: stats.total_pgs,
      badgeText: `${stats.active_pgs} Active`,
      badgeTone: 'emerald',
      subtext: `${stats.pending_pgs} review • ${stats.suspended_pgs} suspended`,
      href: '/properties',
      iconBg: 'bg-blue-50 text-blue-600',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
        </svg>
      ),
    },
    {
      label: 'Occupancy rate',
      value: `${stats.overall_occupancy_rate}%`,
      badgeText: `${stats.total_residents} Residents`,
      badgeTone: 'emerald',
      subtext: `${stats.total_rooms} rooms • ${stats.total_beds} beds`,
      iconBg: 'bg-emerald-50 text-emerald-700',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      ),
    },
    {
      label: 'Platform revenue',
      value: formatCurrency(stats.total_revenue),
      badgeText: growthBadgeText,
      badgeTone: growthTone,
      subtext: 'vs. last month',
      href: '/financials',
      iconBg: 'bg-amber-50 text-amber-600',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
        </svg>
      ),
    },
    {
      label: 'PG Owners',
      value: stats.total_owners,
      badgeText: 'Admins',
      badgeTone: 'blue',
      subtext: 'Platform facility admins',
      href: '/properties',
      iconBg: 'bg-rose-50 text-rose-500',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
    },
    {
      label: 'Subscriptions',
      value: stats.active_subscriptions,
      badgeText: 'Subscribers',
      badgeTone: 'emerald',
      subtext: `${Math.max(0, stats.total_beds - stats.total_residents)} beds available`,
      href: '/subscriptions',
      iconBg: 'bg-orange-50 text-orange-500',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <PageHeader
        title="Operations Dashboard"
        subtitle="Here's what is happening across the MYPGPMS platform today."
        action={
          <div className="w-56">
            <PgFilterDropdown
              value={selectedPgId}
              onChange={(val) => {
                setSelectedPgId(val);
                setLoading(true);
              }}
              options={pgOptions}
            />
          </div>
        }
      />

      {/* Primary 5-Card KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((card) => {
          const content = (
            <div className="bg-white rounded-2xl border border-gray-100/90 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-xs transition-all h-full flex flex-col justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-full ${card.iconBg} flex items-center justify-center shrink-0`}
                >
                  {card.icon}
                </div>
                <span className="text-[13px] font-medium text-gray-600 truncate">
                  {card.label}
                </span>
              </div>

              <div className="mt-3.5 text-2xl sm:text-[26px] font-bold text-gray-900 tracking-tight leading-none truncate">
                {card.value}
              </div>

              <div className="mt-3 flex flex-col items-start gap-1.5">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${BADGE_STYLES[card.badgeTone]}`}
                >
                  {card.badgeText}
                </span>
                <span className="text-[11px] text-gray-400 font-normal truncate w-full">
                  {card.subtext}
                </span>
              </div>
            </div>
          );

          return card.href ? (
            <Link key={card.label} href={card.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={card.label}>{content}</div>
          );
        })}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Smooth Curved Area Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-100/90 p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-base font-bold text-gray-900">Platform Financial Flow</h3>
            <span className="text-xs font-medium text-gray-400">Last 6 months</span>
          </div>

          <FinancialFlowChart data={revenueTrends} />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500 mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#175c46]" />
                Gross Billed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Collected Revenue
              </span>
            </div>
            <Link href="/financials" className="text-[#175c46] font-semibold hover:underline">
              Detailed Platform Financials →
            </Link>
          </div>
        </div>

        {/* Right: Donut Chart with Center Count & Legend */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100/90 p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-bold text-gray-900">PG Facility Distribution</h3>
            <Link href="/properties" className="text-xs font-semibold text-[#175c46] hover:underline">
              Inspect PGs →
            </Link>
          </div>

          <div className="my-auto">
            <PgDistributionChart distribution={pgDistribution} />
          </div>
        </div>
      </div>

      {/* Recent Platform Audit Trail */}
      <div className="bg-white rounded-2xl border border-gray-100/90 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              Recent Platform Activities
            </h3>
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Real-time audit log of administrative actions
            </p>
          </div>
          <Link
            href="/audits"
            className="text-xs font-semibold text-[#175c46] hover:text-[#0f3d2e] transition-colors inline-flex items-center gap-1.5 group"
          >
            <span>Full Audit Trail</span>
            <i className="pi pi-arrow-right text-[10px] transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-gray-50/60 border-b border-gray-100 text-gray-500 font-semibold">
              <tr>
                <th className="px-5 py-3.5 w-20">Sr no.</th>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Module</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5 text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {recentAudits.length > 0 ? (
                recentAudits.map((audit, idx) => (
                  <tr key={audit.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-gray-500 font-medium">
                      {idx + 1}
                    </td>

                    <td className="px-5 py-3.5 font-semibold text-gray-900 whitespace-nowrap">
                      {audit.user || audit.user_name || 'System'}
                    </td>

                    <td className="px-5 py-3.5 text-gray-800 whitespace-nowrap">
                      {audit.action || '—'}
                    </td>

                    <td className="px-5 py-3.5 font-semibold text-gray-900 whitespace-nowrap">
                      {audit.module || 'System'}
                    </td>

                    <td className="px-5 py-3.5 text-gray-600 max-w-[260px]">
                      <span className="block truncate" title={audit.details || audit.description || ''}>
                        {audit.details || audit.description || '—'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                      {audit.created_at_formatted || audit.timestamp || formatDateTime(audit.created_at)}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAudit(audit);
                          setAuditModalOpen(true);
                        }}
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                        title="View Activity Details"
                      >
                        <i className="pi pi-eye text-xs" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-400 text-xs">
                    No recent audit events recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Detail Modal */}
      <AuditDetailModal
        log={selectedAudit}
        visible={auditModalOpen}
        onHide={() => {
          setAuditModalOpen(false);
          setSelectedAudit(null);
        }}
      />
    </div>
  );
}
