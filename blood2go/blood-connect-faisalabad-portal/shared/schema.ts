
export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'user' | 'main_admin';
  created_at: string;
  updated_at: string;
}

export interface Donor {
  id: number;
  name: string;
  phone?: string;
  blood_type?: string;
  university?: string;
  department?: string;
  semester?: string;
  city?: string;
  gender?: string;
  isHostelResident?: boolean;
  last_donation_date?: string;
  next_available_date?: string;
  graduation_year?: number;
  amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface DonorStats {
  total_donors: number;
  total_amount: number;
  avg_amount: number;
  universities_count: number;
}

export interface CreateDonorRequest {
  name: string;
  phone?: string;
  blood_type?: string;
  university?: string;
  department?: string;
  semester?: string;
  city?: string;
  gender?: string;
  isHostelResident?: boolean;
  last_donation_date?: string;
  next_available_date?: string;
  graduation_year?: number;
  amount?: number;
  notes?: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  role?: 'admin' | 'user' | 'main_admin';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  success: boolean;
}
