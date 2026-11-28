'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Dropdown as SelectDropdown } from '@/components/ui/select-dropdown';
import { StatusBadge } from '@/components/ui/status-badge';
import { ExportDropdown } from '@/components/ui/export-dropdown';
import { TablePagination } from '@/components/ui/table-pagination';
import { ClearFilterButton } from '@/components/ui/clear-filter-button';
import { paymentService } from '@/services/payment.service';
import { Payment, PaymentStats } from '@/types/payment';
import { PaymentDetailModal } from '@/components/modules/financials/payment-detail-modal';
import { BrandLoader } from '@/components/ui/brand-loader';
import { EmptyState } from '@/components/ui/empty-state';
import { StatCard, StatCardGrid } from '@/components/ui/stat-card';
import { useDebounce } from '@/hooks/use-debounce';
import { formatCurrency, formatDate } from '@/lib/date-utils';
import { toast } from '@/lib/toast';
import { PgFilterDropdown, usePgOptions } from '@/components/modules/properties/pg-filter-dropdown';

export default function FinancialsPage() {
  const { filterOptions: pgOptions } = usePgOptions();
  const [selectedPgId, setSelectedPgId] = useState('all');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const rowsPerPage = 10;

  const debouncedSearch = useDebounce(search, 300);

  // Modals state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    const pgFilter = selectedPgId !== 'all' ? selectedPgId : undefined;
    try {
      const payRes = await paymentService.getPayments({
        pg_id: pgFilter,
        page,
        limit: rowsPerPage,
        search: debouncedSearch,
        status: statusFilter,
        payment_method: methodFilter,
      });
      setPayments(payRes.payments);
      setTotalRecords(payRes.pagination?.total ?? payRes.payments.length);
    } catch (err) {
      console.error('Failed to load payments:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedPgId, page, debouncedSearch, statusFilter, methodFilter]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchPayments());
  }, [fetchPayments]);

  useEffect(() => {
    let isMounted = true;
    const pgFilter = selectedPgId !== 'all' ? selectedPgId : undefined;
    paymentService
      .getStats(pgFilter)
      .then((statsRes) => {
        if (isMounted) setStats(statsRes);
      })
      .catch((err) => {
        console.error('Failed to load payment stats:', err);
      });
    return () => {
      isMounted = false;
    };
  }, [selectedPgId]);

  const handleExport = async (format: 'xlsx' | 'pdf') => {
    try {
      toast.info(`Generating ${format.toUpperCase()} export...`);
      await paymentService.exportPayments(format, {
        pg_id: selectedPgId !== 'all' ? selectedPgId : undefined,
        search: debouncedSearch,
        status: statusFilter,
        payment_method: methodFilter,
      });
      toast.success('Report downloaded successfully');
    } catch {
      toast.error('Failed to export report');
    }
  };

  const hasActiveFilters = Boolean(
    (selectedPgId && selectedPgId !== 'all') || search || statusFilter || methodFilter
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Platform Financials & Transactions"
        subtitle="Global monitoring of rent collections, subscription payments, transactions, and revenue distribution."
        action={
          <ExportDropdown
            onExport={(fmt) => handleExport(fmt as 'xlsx' | 'pdf')}
          />
        }
      />

      {/* KPI Cards */}
      <StatCardGrid columns={4}>
        <StatCard
          label="Gross Volume"
          value={formatCurrency(stats?.total_revenue ?? 0)}
          icon={<i className="pi pi-wallet text-lg" />}
          iconBg="bg-[#e8f8f0]"
          iconColor="text-[#175c46]"
        />
        <StatCard
          label="Collected Revenue"
          value={formatCurrency(stats?.total_collections ?? 0)}
          icon={<i className="pi pi-check-circle text-lg" />}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          valueColor="text-emerald-700"
        />
        <StatCard
          label="Pending Invoices"
          value={formatCurrency(stats?.pending_dues ?? 0)}
          icon={<i className="pi pi-clock text-lg" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          valueColor="text-amber-700"
        />
        <StatCard
          label="Overdue / Default"
          value={formatCurrency(stats?.overdue_amount ?? 0)}
          icon={<i className="pi pi-exclamation-triangle text-lg" />}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
          valueColor="text-rose-700"
        />
      </StatCardGrid>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
        <div className="w-full sm:w-52">
          <PgFilterDropdown
            label=""
            value={selectedPgId}
            onChange={(val) => {
              setSelectedPgId(val);
              setPage(1);
            }}
            options={pgOptions}
          />
        </div>

        <div className="w-full sm:w-48">
          <SelectDropdown
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Paid', value: 'paid' },
              { label: 'Pending', value: 'pending' },
              { label: 'Overdue', value: 'overdue' },
              { label: 'Refunded', value: 'refunded' },
            ]}
            placeholder="Select status"
          />
        </div>

        <div className="w-full sm:w-52">
          <SelectDropdown
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Payment Methods', value: '' },
              { label: 'UPI', value: 'upi' },
              { label: 'Cash', value: 'cash' },
              { label: 'Card', value: 'card' },
              { label: 'Bank Transfer', value: 'bank_transfer' },
            ]}
            placeholder="Select payment method"
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by invoice, resident, or PG..."
          />
        </div>

        {hasActiveFilters && (
          <ClearFilterButton
            onClick={() => {
              setSelectedPgId('all');
              setSearch('');
              setStatusFilter('');
              setMethodFilter('');
              setPage(1);
            }}
          />
        )}
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-gray-100/90 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {loading ? (
          <div className="py-16 flex justify-center">
            <BrandLoader message="Loading platform payments..." />
          </div>
        ) : payments.length === 0 ? (
          <EmptyState
            title="No Payment Records Found"
            description="No platform transactions match your selected search or filter criteria."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/80 border-b border-gray-100 text-gray-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-5 py-3">Invoice #</th>
                    <th className="px-5 py-3">PG Facility</th>
                    <th className="px-5 py-3">Resident</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Method</th>
                    <th className="px-5 py-3">Due / Paid Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-bold text-gray-900">
                        {pay.invoice_number || `#${pay.id}`}
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-gray-900 block">{pay.pg_name || '—'}</span>
                        <span className="text-[11px] text-gray-400">
                          {pay.room_number ? `Room ${pay.room_number}` : '—'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-medium text-gray-800">{pay.resident_name || '—'}</span>
                      </td>

                      <td className="px-5 py-3.5 font-bold text-gray-900">
                        {formatCurrency(pay.amount)}
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-700 capitalize">
                          {pay.payment_method || '—'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-gray-600">
                        <div>Due: {formatDate(pay.due_date)}</div>
                        {pay.paid_date && (
                          <div className="text-[11px] text-emerald-700 font-medium">
                            Paid: {formatDate(pay.paid_date)}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <StatusBadge status={pay.status} />
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPayment(pay);
                            setDetailModalOpen(true);
                          }}
                          className="w-8 h-8 inline-flex items-center justify-center text-gray-500 hover:text-[#175c46] hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title="View Invoice Details"
                        >
                          <i className="pi pi-eye text-sm" />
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

      <PaymentDetailModal
        payment={selectedPayment}
        visible={detailModalOpen}
        onHide={() => {
          setDetailModalOpen(false);
          setSelectedPayment(null);
        }}
      />
    </div>
  );
}
