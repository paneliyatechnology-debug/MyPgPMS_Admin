import { apiClient } from '@/lib/api-client';
import { Property, PropertyFilterParams, PropertyStats } from '@/types/property';
import { ApiResponse } from '@/types/auth';

export const propertyService = {
  async getProperties(
    params: PropertyFilterParams = {},
    requestOptions: { cacheTtlMs?: number } = {}
  ): Promise<{
    pgs: Property[];
    pagination: { total: number; page: number; limit: number; total_pages: number };
  }> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', String(params.page));
    if (params.limit) queryParams.set('limit', String(params.limit));
    if (params.search) queryParams.set('search', params.search);
    if (params.city) queryParams.set('city', params.city);
    if (params.type) queryParams.set('type', params.type);
    if (params.status) queryParams.set('status', params.status);
    if (params.owner_id) queryParams.set('owner_id', String(params.owner_id));

    const res = await apiClient<ApiResponse<Property[] | { pgs: Property[] }>>(
      `/pgs?${queryParams.toString()}`,
      { showErrorToast: true, cacheTtlMs: requestOptions.cacheTtlMs }
    );

    const pgs = Array.isArray(res.data) ? res.data : res.data?.pgs || [];
    const meta = res.meta || res.pagination;
    const total = meta?.total_records ?? meta?.total ?? pgs.length;
    const page = meta?.page ?? params.page ?? 1;
    const limit = meta?.limit ?? params.limit ?? 10;

    return {
      pgs,
      pagination: {
        total,
        page,
        limit,
        total_pages: meta?.total_pages ?? (Math.ceil(total / limit) || 1),
      },
    };
  },

  async getPropertyById(id: number): Promise<Property | null> {
    const res = await apiClient<ApiResponse<Property>>(`/pgs/${id}`, {
      showErrorToast: true,
    });
    return res.data || null;
  },

  async updateStatus(
    id: number,
    status: 'active' | 'suspended' | 'under_review' | 'inactive',
    reason?: string
  ): Promise<Property | null> {
    const res = await apiClient<ApiResponse<Property>>(`/pgs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, ...(reason ? { reason } : {}) }),
      showSuccessToast: true,
      showErrorToast: true,
    });
    return res.data || null;
  },

  async getStats(): Promise<PropertyStats> {
    const res = await apiClient<ApiResponse<PropertyStats>>('/pgs/stats', {
      showErrorToast: false,
    });
    if (!res.data) {
      return {
        total_pgs: 0,
        active_pgs: 0,
        pending_pgs: 0,
        suspended_pgs: 0,
        inactive_pgs: 0,
        total_rooms: 0,
        total_beds: 0,
        total_residents: 0,
        cities: [],
      };
    }
    return res.data;
  },

  async registerPg(formData: FormData): Promise<{ owner_id: number; pg_id: number; branch_id?: number } | null> {
    const res = await apiClient<ApiResponse<{ owner_id: number; pg_id: number; branch_id?: number }>>(
      '/auth/register-pg',
      {
        method: 'POST',
        body: formData,
        showSuccessToast: true,
        showErrorToast: true,
      }
    );
    return res.data || null;
  },

  async updatePg(formData: FormData): Promise<Property | null> {
    const res = await apiClient<ApiResponse<Property>>('/auth/update-pg', {
      method: 'PUT',
      body: formData,
      showSuccessToast: true,
      showErrorToast: true,
    });
    return res.data || null;
  },
};
