export type ContactMessageStatus = 'pending' | 'in_progress' | 'resolved' | 'archived';

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  ip_address?: string | null;
  user_agent?: string | null;
  resolved_at?: string | null;
  resolved_by?: number | null;
  resolved_by_name?: string | null;
  reply_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactStats {
  total: number;
  pending: number;
  in_progress: number;
  resolved: number;
  archived: number;
}

export interface ContactQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  start_date?: string;
  end_date?: string;
}

export interface UpdateContactStatusPayload {
  status: ContactMessageStatus;
  reply_notes?: string;
}
