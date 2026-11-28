'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Dropdown as SelectDropdown } from '@/components/ui/select-dropdown';
import { ExportDropdown } from '@/components/ui/export-dropdown';
import { DateRangeFilter } from '@/components/ui/date-range-filter';
import { ClearFilterButton } from '@/components/ui/clear-filter-button';
import { TablePagination } from '@/components/ui/table-pagination';
import { StatCard, StatCardGrid } from '@/components/ui/stat-card';
import { auditService } from '@/services/audit.service';
import { AuditLog, AuditStats } from '@/types/audit';
import { AuditDetailModal } from '@/components/modules/audits/audit-detail-modal';
import { BrandLoader } from '@/components/ui/brand-loader';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDateTime } from '@/lib/date-utils';
import { toast } from '@/lib/toast';
import { PgFilterDropdown, usePgOptions } from '@/components/modules/properties/pg-filter-dropdown';

const MODULE_LABELS: Record<string, string> = {
  AUTH: 'Authentication',
  USER: 'Users & Residents',
  RESIDENT: 'Residents',
  ROOM: 'Rooms & Beds',
  BRANCH: 'Branches',
  PAYMENT: 'Payments & Finances',
  COMPLAINT: 'Complaints',
  VISITOR: 'Visitors',
  NOTICE: 'Notices',
  PGS: 'PG Facilities',
  SUBSCRIPTION: 'Subscriptions',
  STAY: 'Stays & Checkouts',
};

const formatCodeLabel = (code: string) =>
  code
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export default function AuditsPage() {
  const { filterOptions: pgOptions } = usePgOptions();
  const [selectedPgId, setSelectedPgId] = useState('all');
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [moduleFilter, setModuleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<'xlsx' | 'pdf' | null>(null);
  const rowsPerPage = 10;

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    const pgFilter = selectedPgId !== 'all' ? selectedPgId : undefined;
    try {
      const isNumericUser = userFilter && /^\d+$/.test(userFilter);
      const auditRes = await auditService.getLogs({
        pg_id: pgFilter,
        page,
        limit: rowsPerPage,
        module: moduleFilter,
        action: actionFilter,
        ...(isNumericUser ? { user_id: userFilter } : userFilter ? { user: userFilter } : {}),
        start_date: startDate,
        end_date: endDate,
      });
      setLogs(auditRes.logs);
      setTotalRecords(auditRes.pagination?.total ?? auditRes.logs.length);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedPgId, page, moduleFilter, actionFilter, userFilter, startDate, endDate]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchLogs());
  }, [fetchLogs]);

  useEffect(() => {
    let isMounted = true;
    const pgFilter = selectedPgId !== 'all' ? selectedPgId : undefined;
    auditService
      .getStats(pgFilter)
      .then((statsRes) => {
        if (isMounted) setStats(statsRes);
      })
      .catch((err) => {
        console.error('Failed to load audit stats:', err);
      });
    return () => {
      isMounted = false;
    };
  }, [selectedPgId]);

  const moduleOptions = useMemo(() => {
    const keys = Object.keys(stats?.modules || {});
    return [
      { label: 'All', value: '' },
      ...keys.map((k) => ({
        label: MODULE_LABELS[k.toUpperCase()] || formatCodeLabel(k),
        value: k,
      })),
    ];
  }, [stats?.modules]);

  const actionOptions = useMemo(() => {
    const keys = Object.keys(stats?.actions || {});
    return [
      { label: 'All', value: '' },
      ...keys.map((k) => ({
        label: formatCodeLabel(k),
        value: k,
      })),
    ];
  }, [stats?.actions]);

  const userOptions = useMemo(() => {
    const users = stats?.users || [];
    return [
      { label: 'All', value: '' },
      ...users.map((u) => ({
        label: u.name,
        value: u.value,
      })),
    ];
  }, [stats?.users]);

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    setIsExporting(true);
    setExportingFormat(format);
    try {
      const isNumericUser = userFilter && /^\d+$/.test(userFilter);
      await auditService.exportLogs(format, {
        pg_id: selectedPgId !== 'all' ? selectedPgId : undefined,
        module: moduleFilter,
        action: actionFilter,
        ...(isNumericUser ? { user_id: userFilter } : userFilter ? { user: userFilter } : {}),
        start_date: startDate,
        end_date: endDate,
      });
      toast.success('Activity log downloaded successfully');
    } catch {
      toast.error('Failed to export activity log');
    } finally {
      setIsExporting(false);
      setExportingFormat(null);
    }
  };

  const hasActiveFilters = Boolean(
    (selectedPgId && selectedPgId !== 'all') || moduleFilter || actionFilter || userFilter || startDate || endDate
  );

  const clearFilters = () => {
    setSelectedPgId('all');
    setModuleFilter('');
    setActionFilter('');
    setUserFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Administrative Activity Log"
        subtitle="Track all admin actions and system changes."
        action={
          <ExportDropdown
            label="Export Log"
            isExporting={isExporting}
            exportingFormat={exportingFormat}
            onExport={(fmt) => handleExport(fmt as 'xlsx' | 'pdf')}
          />
        }
      />

      {/* 4 KPI Cards matching Reference */}
      <StatCardGrid columns={4}>
        <StatCard
          label="Total Activities"
          labelColor="text-[#175c46]"
          value={stats?.total_logs ?? 0}
          icon={
            <svg className="w-5 h-5 stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l3-7 4 14 3-7h4" />
            </svg>
          }
          iconBg="bg-[#e8f8f0]"
          iconColor="text-[#175c46]"
        />
        <StatCard
          label="Today"
          labelColor="text-blue-600"
          value={stats?.total_actions_today ?? 0}
          icon={<i className="pi pi-calendar text-base" />}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />
        <StatCard
          label="Last 7 Days"
          labelColor="text-amber-600"
          value={stats?.last_7_days ?? 0}
          icon={<i className="pi pi-calendar text-base" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          label="Last 30 Days"
          labelColor="text-rose-600"
          value={stats?.last_30_days ?? 0}
          icon={<i className="pi pi-calendar text-base" />}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
        />
      </StatCardGrid>

      {/* Filters Row (PG, Modules, Actions, Users, Date Range) */}
      <div className="flex flex-col lg:flex-row lg:items-end gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 flex-1 items-end">
          <PgFilterDropdown
            label="PG Property"
            value={selectedPgId}
            onChange={(val) => {
              setSelectedPgId(val);
              setPage(1);
            }}
            options={pgOptions}
          />
          <SelectDropdown
            id="audit-filter-modules"
            label="Modules"
            value={moduleFilter}
            onChange={(e) => {
              setModuleFilter(e.target.value);
              setPage(1);
            }}
            options={moduleOptions}
            placeholder="Select module"
          />

          <SelectDropdown
            id="audit-filter-actions"
            label="Actions"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            options={actionOptions}
            placeholder="Select action"
          />

          <SelectDropdown
            id="audit-filter-users"
            label="Users"
            value={userFilter}
            onChange={(e) => {
              setUserFilter(e.target.value);
              setPage(1);
            }}
            options={userOptions}
            placeholder="Select user"
          />

          <div className="w-full space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-gray-800 tracking-tight block">
              Date Range
            </label>
            <DateRangeFilter
              className="w-full"
              startDate={startDate}
              endDate={endDate}
              onChange={(s, e) => {
                setStartDate(s);
                setEndDate(e);
                setPage(1);
              }}
              placeholder="Select Date Range"
            />
          </div>
        </div>

        {hasActiveFilters && <ClearFilterButton onClick={clearFilters} />}
      </div>

      {/* Activity Table */}
      <div className="bg-white rounded-2xl border border-gray-100/90 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {loading ? (
          <div className="py-16 flex justify-center">
            <BrandLoader message="Loading activity log..." />
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            title="No Activity Logs Found"
            description="No administrative activity events match your selected filters."
          />
        ) : (
          <>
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
                  {logs.map((log, idx) => (
                    <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 text-gray-500 font-medium">
                        {(page - 1) * rowsPerPage + idx + 1}
                      </td>

                      <td className="px-5 py-3.5 font-semibold text-gray-900 whitespace-nowrap">
                        {log.user || log.user_name || 'System'}
                      </td>

                      <td className="px-5 py-3.5 text-gray-800 whitespace-nowrap">
                        {log.action || '—'}
                      </td>

                      <td className="px-5 py-3.5 font-semibold text-gray-900 whitespace-nowrap">
                        {log.module || 'System'}
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 max-w-[260px]">
                        <span className="block truncate" title={log.details || log.description || ''}>
                          {log.details || log.description || '—'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                        {log.created_at_formatted || log.timestamp || formatDateTime(log.created_at)}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLog(log);
                            setDetailModalOpen(true);
                          }}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                          title="View Activity Details"
                        >
                          <i className="pi pi-eye text-xs" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50/40">
              <TablePagination
                currentPage={page}
                totalCount={totalRecords}
                pageSize={rowsPerPage}
                onPageChange={(p) => setPage(p)}
                className="!pt-0"
              />
            </div>
          </>
        )}
      </div>

      <AuditDetailModal
        log={selectedLog}
        visible={detailModalOpen}
        onHide={() => {
          setDetailModalOpen(false);
          setSelectedLog(null);
        }}
      />
    </div>
  );
}
