'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { Dropdown as SelectDropdown } from '@/components/ui/select-dropdown';
import { StatusBadge } from '@/components/ui/status-badge';
import { ClearFilterButton } from '@/components/ui/clear-filter-button';
import { TablePagination } from '@/components/ui/table-pagination';
import { StatCard, StatCardGrid } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { propertyService } from '@/services/property.service';
import { Property, PropertyStats } from '@/types/property';
import { PropertyDetailModal } from '@/components/modules/properties/property-detail-modal';
import { PropertyStatusModal } from '@/components/modules/properties/property-status-modal';
import { BrandLoader } from '@/components/ui/brand-loader';
import { EmptyState } from '@/components/ui/empty-state';
import { useDebounce } from '@/hooks/use-debounce';

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [stats, setStats] = useState<PropertyStats | null>(null);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const rowsPerPage = 10;

  const debouncedSearch = useDebounce(search, 300);

  // Modals state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const res = await propertyService.getProperties({
        page,
        limit: rowsPerPage,
        search: debouncedSearch,
        type: typeFilter,
        status: statusFilter,
        city: cityFilter,
      });
      setProperties(res.pgs);
      setTotalRecords(res.pagination.total);
    } catch (err) {
      console.error('Failed to load properties:', err);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, typeFilter, statusFilter, cityFilter]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchProperties());
  }, [fetchProperties]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await propertyService.getStats();
      setStats(res);
      if (Array.isArray(res.cities)) {
        setCities(res.cities);
      }
    } catch {
      // ignore non-fatal stats fetch error
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchStats());
  }, [fetchStats]);

  const handleStatusChange = async (
    propertyId: number,
    newStatus: 'active' | 'suspended' | 'under_review' | 'inactive'
  ) => {
    await propertyService.updateStatus(propertyId, newStatus);
    fetchProperties();
    fetchStats();
  };

  const hasActiveFilters = Boolean(search || typeFilter || statusFilter || cityFilter);

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('');
    setStatusFilter('');
    setCityFilter('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Property Management (PGs)"
        subtitle="Manage all paying guest properties registered on the platform, review new registrations, and regulate operational access."
        action={
          <Link href="/properties/new">
            <Button type="button">
              <i className="pi pi-plus text-xs" />
              <span>Register New PG</span>
            </Button>
          </Link>
        }
      />

      {/* KPI Summary Cards */}
      <StatCardGrid columns={4}>
        <StatCard
          label="Total Properties"
          value={stats?.total_pgs ?? 0}
          icon={<i className="pi pi-building text-lg" />}
          iconBg="bg-[#e8f8f0]"
          iconColor="text-[#175c46]"
        />
        <StatCard
          label="Active & Verified"
          value={stats?.active_pgs ?? 0}
          icon={<i className="pi pi-check-circle text-lg" />}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          label="Under Review"
          value={stats?.pending_pgs ?? 0}
          icon={<i className="pi pi-clock text-lg" />}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          label="Suspended"
          value={stats?.suspended_pgs ?? 0}
          icon={<i className="pi pi-ban text-lg" />}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
        />
      </StatCardGrid>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
        <SelectDropdown
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { label: 'All Property Types', value: '' },
            { label: 'Co-ed Living', value: 'coed' },
            { label: 'Boys PG', value: 'boys' },
            { label: 'Girls PG', value: 'girls' },
            { label: 'Other', value: 'other' },
          ]}
          placeholder="Select property type"
        />

        <SelectDropdown
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { label: 'All Statuses', value: '' },
            { label: 'Active', value: 'active' },
            { label: 'Under Review', value: 'under_review' },
            { label: 'Suspended', value: 'suspended' },
            { label: 'Inactive', value: 'inactive' },
          ]}
          placeholder="Select status"
        />

        <SelectDropdown
          value={cityFilter}
          onChange={(e) => {
            setCityFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { label: 'All Cities', value: '' },
            ...cities.map((c) => ({ label: c, value: c })),
          ]}
          placeholder="Select city"
        />

        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search by PG name, city, or owner..."
            />
          </div>
          {hasActiveFilters && <ClearFilterButton onClick={clearFilters} />}
        </div>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-2xl border border-gray-100/90 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        {loading ? (
          <div className="py-16 flex justify-center">
            <BrandLoader message="Loading properties..." />
          </div>
        ) : properties.length === 0 ? (
          <EmptyState
            title="No Properties Found"
            description="No registered PG properties match your selected search or filter criteria."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/80 border-b border-gray-100 text-gray-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-5 py-3">Property Name</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">Owner / Contact</th>
                    <th className="px-5 py-3">Capacity & Occupancy</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {properties.map((pg) => (
                    <tr key={pg.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                            {pg.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block text-xs">{pg.name}</span>
                            <span className="text-[11px] text-gray-400 font-mono">ID: #{pg.id}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="capitalize font-semibold text-gray-800">{pg.type}</span>
                        {Array.isArray(pg.amenities) && (
                          <span className="text-[10px] text-gray-400 block mt-0.5">
                            {pg.amenities.length} Amenities
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-medium text-gray-900">{pg.city || '—'}</span>
                        <span className="text-[11px] text-gray-400 block truncate max-w-[160px]">{pg.address}</span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-gray-900 block">{pg.owner_name || '—'}</span>
                        <span className="text-[11px] text-gray-500">{pg.phone}</span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="font-medium text-gray-900">
                          {pg.total_rooms} Rooms • {pg.total_beds} Beds
                        </div>
                        <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                          {pg.active_residents_count ?? 0} Residents ({pg.occupancy_rate ?? 0}%)
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <StatusBadge status={pg.status} />
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProperty(pg);
                              setDetailModalOpen(true);
                            }}
                            className="w-8 h-8 inline-flex items-center justify-center text-gray-500 hover:text-[#175c46] hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="View Property Details"
                          >
                            <i className="pi pi-eye text-sm" />
                          </button>
                          <Link
                            href={`/properties/${pg.id}/edit`}
                            className="w-8 h-8 inline-flex items-center justify-center text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit PG & Owner"
                          >
                            <i className="pi pi-pencil text-sm" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProperty(pg);
                              setStatusModalOpen(true);
                            }}
                            className="w-8 h-8 inline-flex items-center justify-center text-gray-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                            title="Modify Status"
                          >
                            <i className="pi pi-cog text-sm" />
                          </button>
                        </div>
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

      <PropertyDetailModal
        property={selectedProperty}
        visible={detailModalOpen}
        onHide={() => {
          setDetailModalOpen(false);
          setSelectedProperty(null);
        }}
        onStatusChange={(prop) => {
          setSelectedProperty(prop);
          setStatusModalOpen(true);
        }}
      />

      <PropertyStatusModal
        property={selectedProperty}
        visible={statusModalOpen}
        onHide={() => {
          setStatusModalOpen(false);
          setSelectedProperty(null);
        }}
        onConfirm={handleStatusChange}
      />
    </div>
  );
}
