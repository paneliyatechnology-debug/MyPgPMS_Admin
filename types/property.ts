export interface BankDetails {
  pg_upi_id: string | null;
  pg_bank_name: string | null;
  pg_account_number: string | null;
  pg_ifsc_code: string | null;
  pg_account_holder_name: string | null;
}

export interface Property {
  id: number;
  owner_id: number;
  name: string;
  type: 'boys' | 'girls' | 'coed' | 'other';
  phone: string;
  address: string;
  city: string | null;
  state: string | null;
  pincode: string | null;
  total_rooms: number;
  total_beds: number;
  amenities: string[] | null;
  rules?: string | null;
  status: 'active' | 'inactive' | 'suspended' | 'under_review';
  logo?: string | null;
  logo_url?: string | null;
  owner_name?: string | null;
  owner_email?: string | null;
  owner_phone?: string | null;
  owner_gender?: string | null;
  owner_address?: string | null;
  owner_profile_photo?: string | null;
  owner_profile_photo_url?: string | null;
  bank_details?: BankDetails;
  active_residents_count?: number;
  occupancy_rate?: number;
  created_at: string;
  updated_at: string;
}

export interface PropertyStats {
  total_pgs: number;
  active_pgs: number;
  pending_pgs: number;
  suspended_pgs: number;
  inactive_pgs: number;
  total_rooms: number;
  total_beds: number;
  total_residents: number;
  cities: string[];
}

export interface PropertyFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  type?: string;
  status?: string;
  owner_id?: number | string;
}
