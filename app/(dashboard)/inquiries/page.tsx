'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { Dropdown as SelectDropdown } from '@/components/ui/select-dropdown';
import { DateRangeFilter } from '@/components/ui/date-range-filter';
import { SearchInput } from '@/components/ui/search-input';
import { ClearFilterButton } from '@/components/ui/clear-filter-button';
import { TablePagination } from '@/components/ui/table-pagination';
import { StatCard, StatCardGrid } from '@/components/ui/stat-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { BrandLoader } from '@/components/ui/brand-loader';
import { EmptyState } from '@/components/ui/empty-state';
import { ContactDetailModal } from '@/components/modules/contact/contact-detail-modal';
import { contactService } from '@/services/contact.service';
import { ContactMessage, ContactStats, ContactMessageStatus } from '@/types/contact';
import { toast } from '@/lib/toast';

const STATUS_FILTER_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Archived', value: 'archived' },
];

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState<ContactStats>({
    total: 0,
    pending: 0,
    in_progress: 0,
    resolved: 0,
    archived: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const rowsPerPage = 10;

  // Detail Modal
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Fetch KPI Stats
  const fetchStats = useCallback(async () => {
    try {
      const data = await contactService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load contact stats:', err);
    }
  }, []);

  // Fetch Messages List
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contactService.getMessages({
        page,
        limit: rowsPerPage,
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      });

      setMessages(res.messages);
      setTotalRecords(res.pagination?.total_records ?? res.pagination?.total ?? res.messages.length);
    } catch (err) {
      console.error('Failed to load contact messages:', err);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search, startDate, endDate]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchStats());
  }, [fetchStats]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchMessages());
  }, [fetchMessages]);

  const handleStatusUpdate = async (id: number, nextStatus: ContactMessageStatus, replyNotes?: string) => {
    try {
      await contactService.updateStatus(id, {
        status: nextStatus,
        reply_notes: replyNotes,
      });
      toast.success('Inquiry status updated successfully');
      fetchMessages();
      fetchStats();
    } catch {
      // error handled in api-client
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      await contactService.deleteMessage(id);
      toast.success('Message deleted successfully');
      fetchMessages();
      fetchStats();
    } catch {
      // error handled in api-client
    }
  };

  const clearFilters = () => {
    setStatusFilter('');
    setSearch('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(statusFilter || search || startDate || endDate);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Inquiries & Support Messages"
        subtitle="Review, respond, and resolve public website inquiries and onboarding requests."
      />

      {/* KPI Stats Grid */}
      <StatCardGrid columns={4}>
        <StatCard
          label="Total Inquiries"
          labelColor="text-[#175c46]"
          value={stats.total}
          icon={<i className="pi pi-inbox text-base sm:text-lg" />}
          iconBg="bg-[#e8f8f0]"
          iconColor="text-[#175c46]"
        />
        <StatCard
          label="Pending Review"
          labelColor="text-amber-600"
          value={stats.pending}
          icon={<i className="pi pi-clock text-base sm:text-lg" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          valueColor="text-amber-700"
        />
        <StatCard
          label="In Progress"
          labelColor="text-blue-600"
          value={stats.in_progress}
          icon={<i className="pi pi-spin pi-spinner text-base sm:text-lg" />}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          valueColor="text-blue-700"
        />
        <StatCard
          label="Resolved"
          labelColor="text-teal-600"
          value={stats.resolved}
          icon={<i className="pi pi-check-circle text-base sm:text-lg" />}
          iconBg="bg-teal-50"
          iconColor="text-teal-600"
          valueColor="text-teal-700"
        />
      </StatCardGrid>

      {/* Filters Row (Status, Date Range, Search) */}
      <div className="flex flex-col lg:flex-row lg:items-end gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 flex-1 items-end">
          <SelectDropdown
            id="inquiry-filter-status"
            label="Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={STATUS_FILTER_OPTIONS}
            placeholder="Select status"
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

          <div className="w-full space-y-1.5">
            <label className="text-xs sm:text-sm font-semibold text-gray-800 tracking-tight block">
              Search
            </label>
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search by sender, email, or subject..."
            />
          </div>
        </div>

        {hasActiveFilters && <ClearFilterButton onClick={clearFilters} />}
      </div>

      {/* Inquiries Table */}
      <div className="bg-white rounded-2xl border border-gray-100/90 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {loading ? (
          <div className="py-16 flex justify-center">
            <BrandLoader message="Loading inquiries..." />
          </div>
        ) : messages.length === 0 ? (
          <EmptyState
            title="No Inquiries Found"
            description="No contact messages or support inquiries match your selected filters."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-[13px]">
                <thead className="bg-gray-50/60 border-b border-gray-100 text-gray-500 font-semibold">
                  <tr>
                    <th className="px-5 py-3.5 w-20">Sr no.</th>
                    <th className="px-5 py-3.5">Sender</th>
                    <th className="px-5 py-3.5">Subject</th>
                    <th className="px-5 py-3.5">Message</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5 text-right w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {messages.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 text-gray-500 font-medium">
                        {(page - 1) * rowsPerPage + idx + 1}
                      </td>

                      <td className="px-5 py-3.5 font-semibold text-gray-900 whitespace-nowrap">
                        <span className="block">
                          {item.name}
                        </span>
                        <a
                          href={`mailto:${item.email}`}
                          className="text-[11px] text-gray-400 font-normal hover:text-[#175c46] hover:underline"
                        >
                          {item.email}
                        </a>
                      </td>

                      <td className="px-5 py-3.5 text-gray-800 whitespace-nowrap">
                        {item.subject || '—'}
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 max-w-[280px]">
                        <span className="block truncate" title={item.message}>
                          {item.message || '—'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                        {item.created_at}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMessage(item);
                            setDetailModalOpen(true);
                          }}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                          title="View Inquiry Details"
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

      {/* Contact Details & Status Modal */}
      <ContactDetailModal
        message={selectedMessage}
        visible={detailModalOpen}
        onHide={() => {
          setDetailModalOpen(false);
          setSelectedMessage(null);
        }}
        onStatusUpdate={handleStatusUpdate}
        onDelete={handleDeleteMessage}
      />
    </div>
  );
}
