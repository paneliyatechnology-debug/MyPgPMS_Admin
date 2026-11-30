import { apiClient } from '@/lib/api-client';
import { ApiResponse, PaginationMeta } from '@/types/auth';
import {
  ContactMessage,
  ContactStats,
  ContactQueryParams,
  UpdateContactStatusPayload,
} from '@/types/contact';

export interface ContactListResult {
  messages: ContactMessage[];
  pagination: PaginationMeta | null;
}

export const contactService = {
  /**
   * Get contact messages KPI statistics
   */
  async getStats(): Promise<ContactStats> {
    const res = await apiClient<ApiResponse<ContactStats>>('/contact/stats', {
      method: 'GET',
      showErrorToast: false,
    });
    return (
      res.data ?? {
        total: 0,
        pending: 0,
        in_progress: 0,
        resolved: 0,
        archived: 0,
      }
    );
  },

  /**
   * Get paginated contact messages list with optional filters
   */
  async getMessages(params: ContactQueryParams = {}): Promise<ContactListResult> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.status) query.set('status', params.status);
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.start_date) query.set('start_date', params.start_date);
    if (params.end_date) query.set('end_date', params.end_date);

    const qs = query.toString();
    const endpoint = `/contact${qs ? `?${qs}` : ''}`;

    const res = await apiClient<ApiResponse<ContactMessage[]>>(endpoint, {
      method: 'GET',
      showErrorToast: true,
    });

    const messages = Array.isArray(res.data) ? res.data : [];
    const pagination = res.meta || res.pagination || null;

    return {
      messages,
      pagination,
    };
  },

  /**
   * Get single contact message details by ID
   */
  async getMessageById(id: number | string): Promise<ContactMessage> {
    const res = await apiClient<ApiResponse<ContactMessage>>(`/contact/${id}`, {
      method: 'GET',
      showErrorToast: true,
    });

    if (!res.data) {
      throw new Error('Contact message not found');
    }

    return res.data;
  },

  /**
   * Update message status & reply notes
   */
  async updateStatus(
    id: number | string,
    payload: UpdateContactStatusPayload
  ): Promise<ContactMessage> {
    const res = await apiClient<ApiResponse<ContactMessage>>(`/contact/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
      showSuccessToast: true,
      showErrorToast: true,
    });

    return res.data as ContactMessage;
  },

  /**
   * Soft delete a contact message
   */
  async deleteMessage(id: number | string): Promise<void> {
    await apiClient(`/contact/${id}`, {
      method: 'DELETE',
      showSuccessToast: true,
      showErrorToast: true,
    });
  },
};
