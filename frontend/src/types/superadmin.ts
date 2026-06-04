// Super Admin API Types

// Company Management Types
export interface Company {
  id: number;
  name: string;
  saas_tier: 'GROWTH_SUITE' | 'PRO_SUITE' | 'ENTERPRISE_SUITE';
  contact_email?: string;
  status: 'active' | 'inactive';
  users_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CompanyResponse {
  data: Company[];
  page?: number;
  per_page?: number;
  total?: number;
  total_pages?: number;
}

// User Management Types
export interface SuperAdminUser {
  auth0_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'DESIGNER' | 'HOMEOWNER' | 'FACTORY' | 'ADMIN' | 'SUPER_ADMIN';
  account_branch?: 'FREELANCE' | 'SAAS_TENANT' | 'STAFF';
  active_company_id?: number;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

export interface UserResponse {
  data: SuperAdminUser[];
  page?: number;
  per_page?: number;
  total?: number;
  total_pages?: number;
}

// Invitation Types
export interface Invitation {
  token: string;
  company_id: number;
  email: string;
  role: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  created_at: string;
  expires_at: string;
  accepted_at?: string;
}

export interface InvitationResponse {
  data: Invitation[];
}

// Analytics Types
export interface AnalyticsOverview {
  total_users: number;
  active_users: number;
  total_companies: number;
  active_companies: number;
  open_tickets: number;
  pending_invites: number;
  platform_revenue?: number;
}

export interface UsersByRole {
  role: string;
  count: number;
}

export interface CompaniesByTier {
  tier: string;
  count: number;
}

export interface SignupData {
  date: string;
  count: number;
}

// Announcement Types
export interface Announcement {
  id: number;
  title: string;
  body: string;
  target_role: string;
  is_active: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  expires_at?: string;
}

export interface AnnouncementResponse {
  data: Announcement[];
  page?: number;
  per_page?: number;
  total?: number;
}

// Ticket Types
export interface SupportTicketDetail {
  id?: string;
  ticket_code: string;
  title: string;
  description?: string;
  category: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_to_user_id?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  comments?: TicketComment[];
}

export interface TicketComment {
  id?: string;
  content: string;
  author_id?: string;
  author_name?: string;
  created_at?: string;
  is_staff_reply?: boolean;
}

export interface TicketResponse {
  data: SupportTicketDetail[];
  page?: number;
  per_page?: number;
  total?: number;
  total_pages?: number;
}
