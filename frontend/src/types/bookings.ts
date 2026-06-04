export type ConsultationType = 'design' | 'vastu';
export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export interface ConsultationPackage {
  id: string;
  type: ConsultationType;
  duration: number; // in minutes
  price: number; // 0 for free
  label: string;
  description: string;
}

export interface Booking {
  id: string;
  expertId?: number;
  expertType?: string;
  consultationType: ConsultationType;
  packageId: string;
  date: Date;
  time: string;
  status: BookingStatus;
  notes?: string;
  createdAt: Date;
  zoomMeetingId?: string;
  zoomJoinUrl?: string;
  zoomPassword?: string;
  zoomStartUrl?: string;
  meetingType?: 'online' | 'in-person';
  designer?: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
  package?: {
    id: number;
    type: string;
    duration: number;
    price: number;
    label: string;
    description: string;
  };
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export const DESIGN_PACKAGES: ConsultationPackage[] = [
  {
    id: 'design-free-15',
    type: 'design',
    duration: 15,
    price: 0,
    label: 'Free Introductory Call',
    description: 'A quick 15-minute call to discuss your interior design needs and how we can help.',
  },
  {
    id: 'design-paid-30',
    type: 'design',
    duration: 30,
    price: 999,
    label: '30 Min Consultation',
    description: 'In-depth discussion about your design requirements, space planning, and initial recommendations.',
  },
  {
    id: 'design-paid-60',
    type: 'design',
    duration: 60,
    price: 1499,
    label: '60 Min Consultation',
    description: 'Comprehensive consultation with detailed design concepts, material suggestions, and budgeting guidance.',
  },
];

export const VASTU_PACKAGES: ConsultationPackage[] = [
  {
    id: 'vastu-free-15',
    type: 'vastu',
    duration: 15,
    price: 0,
    label: 'Free Introductory Call',
    description: 'A quick 15-minute call to understand your Vastu concerns and how we can help.',
  },
  {
    id: 'vastu-paid-60',
    type: 'vastu',
    duration: 60,
    price: 2499,
    label: '60 Min Consultation',
    description: 'Detailed Vastu analysis of your property with remedies and recommendations.',
  },
];

export const TIME_SLOTS: TimeSlot[] = [
  { time: '09:00 AM', available: true },
  { time: '09:30 AM', available: true },
  { time: '10:00 AM', available: true },
  { time: '10:30 AM', available: true },
  { time: '11:00 AM', available: true },
  { time: '11:30 AM', available: true },
  { time: '12:00 PM', available: false },
  { time: '12:30 PM', available: false },
  { time: '02:00 PM', available: true },
  { time: '02:30 PM', available: true },
  { time: '03:00 PM', available: true },
  { time: '03:30 PM', available: true },
  { time: '04:00 PM', available: true },
  { time: '04:30 PM', available: true },
  { time: '05:00 PM', available: true },
  { time: '05:30 PM', available: true },
];

// Mock bookings data
export const MOCK_BOOKINGS: Booking[] = [
  {
    id: '1',
    consultationType: 'design',
    packageId: 'design-paid-30',
    date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    time: '10:00 AM',
    status: 'upcoming',
    createdAt: new Date(),
  },
  {
    id: '2',
    consultationType: 'vastu',
    packageId: 'vastu-free-15',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    time: '02:30 PM',
    status: 'upcoming',
    createdAt: new Date(),
  },
  {
    id: '3',
    consultationType: 'design',
    packageId: 'design-paid-60',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    time: '11:00 AM',
    status: 'completed',
    notes: 'Discussed living room and kitchen design concepts.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  },
];
