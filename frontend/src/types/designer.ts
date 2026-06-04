// Designer-specific types for dashboard

export interface DesignerProject {
  id: string;
  projectName: string;
  projectId: string;
  customerName: string;
  customerPhone?: string;
  status: 'active' | 'completed' | 'on-hold';
  progress: number;
  lastUpdated: Date;
  boqStatus: 'pending' | 'sent' | 'approved';
  paymentStatus: 'pending' | 'partial' | 'completed';
  amountPaid: number;
  totalAmount: number;
}

export interface ConsultationBooking {
  id: string;
  customerName: string;
  customerPhone?: string;
  date: Date;
  time: string;
  duration: number; // in minutes
  type: 'online' | 'in-person';
  status: 'upcoming' | 'completed' | 'cancelled';
  notes?: string;
  zoomMeetingId?: string;
  zoomJoinUrl?: string;
  zoomStartUrl?: string; // Host start URL
  zoomPassword?: string;
}

export interface AvailabilitySlot {
  id: string;
  dayOfWeek?: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  date?: Date;
}

export interface DesignerDesignLibraryItem {
  id: string;
  title: string;
  type: 'render' | 'executed' | 'favorite';
  thumbnail: string;
  createdAt: Date;
}

export interface DesignerStats {
  completedProjects: number;
  activeProjects: number;
  aiCredits: number;
  leadCredits: number;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  review: string;
  projectName: string;
  date: Date;
}

export const DESIGN_EXPERTISE_OPTIONS = [
  'Modern',
  'Minimalist',
  'Contemporary',
  'Traditional',
  'Industrial',
  'Scandinavian',
  'Bohemian',
  'Japandi',
  'Art Deco',
  'Mid-Century Modern',
  'Rustic',
  'Coastal',
  'Farmhouse',
  'Transitional',
  'Eclectic',
];

// Mock data for designer dashboard
