export type UserRole = 'homeowner' | 'designer' | 'factory' | 'contractor' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  avatar?: string;
  role: UserRole;
  joinedDate: Date;
}

export interface DesignPreference {
  id: string;
  label: string;
  selected: boolean;
}

export interface Project {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'on-hold';
  progress: number;
  lastUpdated: Date;
  thumbnail?: string;
}

export interface DesignLibraryItem {
  id: string;
  title: string;
  type: 'render' | 'moodboard' | 'favorite' | 'property' | 'document';
  thumbnail: string;
  createdAt: Date;
  albumId?: number;
}

export interface Album {
  id: number;
  name: string;
  type: 'render' | 'moodboard' | 'favorite';
  thumbnail?: string | null;
  createdAt: Date;
  updatedAt: Date;
  itemCount: number;
}

export interface Property {
  id: string;
  name: string;
  addressLine1?: string;
  city: string;
  state?: string;
  pincode?: string;
  configuration: string;
  propertyType: 'new-flat' | 'resale' | 'villa' | 'independent-house';
  possessionStatus: 'in-hand' | 'due-30' | 'due-90' | 'under-construction';
  floorplanUrl?: string;
}

export interface UserDocument {
  id: string;
  name: string;
  type: 'boq' | 'warranty' | 'handover-checklist' | 'invoice' | 'other';
  uploadedAt: Date;
  fileUrl?: string;
}

export interface UpcomingMeeting {
  id: string;
  title: string;
  date: Date;
  time: string;
  with: string;
  type: 'consultation' | 'site-visit' | 'review';
}

export const PROPERTY_TYPE_LABELS: Record<Property['propertyType'], string> = {
  'new-flat': 'Flat',
  'resale': 'Resale',
  'villa': 'Villa',
  'independent-house': 'Independent House',
};

export const POSSESSION_STATUS_LABELS: Record<Property['possessionStatus'], string> = {
  'in-hand': 'Possession in hand',
  'due-30': 'Possession due in 30 days',
  'due-90': 'Possession due in 90 days',
  'under-construction': 'Under Construction',
};

export const DOCUMENT_TYPE_LABELS: Record<UserDocument['type'], string> = {
  'boq': 'BOQ',
  'warranty': 'Warranty Document',
  'handover-checklist': 'Handover Checklist',
  'invoice': 'Invoice',
  'other': 'Other',
};

export const MOCK_PROPERTIES: Property[] = [
  {
    id: '1',
    name: 'Rajapushpa Provincia',
    configuration: '3BHK',
    propertyType: 'new-flat',
    city: 'Hyderabad',
    possessionStatus: 'in-hand',
  },
];

export const MOCK_DOCUMENTS: UserDocument[] = [
  { id: '1', name: 'Living Room BOQ', type: 'boq', uploadedAt: new Date('2024-12-10') },
  { id: '2', name: 'Modular Kitchen Warranty', type: 'warranty', uploadedAt: new Date('2024-11-20') },
];

export const MOCK_MEETINGS: UpcomingMeeting[] = [
  { id: '1', title: 'Design Consultation', date: new Date('2024-12-22'), time: '10:00 AM', with: 'Rahul Designer', type: 'consultation' },
  { id: '2', title: 'Site Visit', date: new Date('2024-12-24'), time: '3:00 PM', with: 'Project Manager', type: 'site-visit' },
];

export interface SupportTicket {
  id: string;
  title: string;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  lastUpdated: Date;
}

export const MOCK_TICKETS: SupportTicket[] = [
  { id: '1', title: 'Kitchen cabinet delivery delayed', status: 'open', priority: 'high', createdAt: new Date('2024-12-15'), lastUpdated: new Date('2024-12-18') },
  { id: '2', title: 'Paint color mismatch in bedroom', status: 'in-progress', priority: 'medium', createdAt: new Date('2024-12-10'), lastUpdated: new Date('2024-12-17') },
  { id: '3', title: 'Warranty claim for flooring', status: 'closed', priority: 'low', createdAt: new Date('2024-11-20'), lastUpdated: new Date('2024-12-01') },
];

export interface Offer {
  id: string;
  title: string;
  description: string;
  badgeText?: string | null;
  discountType: "PERCENT" | "FIXED" | "NONE";
  discountValue?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
  isActive: boolean;
  sortOrder?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export const MOCK_OFFERS: Offer[] = [];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  homeowner: 'Homeowner',
  designer: 'Designer',
  factory: 'Factory Owner',
  contractor: 'Contractor',
  admin: 'Admin',
};

export const USER_ROLE_COLORS: Record<UserRole, string> = {
  homeowner: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  designer: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  factory: 'bg-green-500/10 text-green-600 border-green-500/20',
  contractor: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  admin: 'bg-red-500/10 text-red-600 border-red-500/20',
};

export const DESIGN_STYLES: DesignPreference[] = [
  { id: 'modern', label: 'Modern', selected: true },
  { id: 'minimalist', label: 'Minimalist', selected: true },
  { id: 'contemporary', label: 'Contemporary', selected: true },
  { id: 'traditional', label: 'Traditional', selected: false },
  { id: 'industrial', label: 'Industrial', selected: false },
  { id: 'scandinavian', label: 'Scandinavian', selected: false },
  { id: 'bohemian', label: 'Bohemian', selected: false },
  { id: 'japandi', label: 'Japandi', selected: false },
];

export const MOCK_USER: UserProfile = {
  id: '1',
  name: 'Priya Sharma',
  email: 'priya@example.com',
  phone: '+91 98765 43210',
  location: 'Mumbai, Maharashtra',
  role: 'homeowner',
  joinedDate: new Date('2024-06-15'),
};

export const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'Living Room Makeover',
    status: 'active',
    progress: 65,
    lastUpdated: new Date('2024-12-18'),
  },
  {
    id: '2',
    name: 'Kitchen Renovation',
    status: 'completed',
    progress: 100,
    lastUpdated: new Date('2024-11-20'),
  },
];

export const MOCK_LIBRARY_ITEMS: DesignLibraryItem[] = [
  { id: '1', title: 'Living Room Render 1', type: 'render', thumbnail: '', createdAt: new Date('2024-12-15') },
  { id: '2', title: 'Bedroom Moodboard', type: 'moodboard', thumbnail: '', createdAt: new Date('2024-12-10') },
  { id: '3', title: 'Scandinavian Kitchen', type: 'favorite', thumbnail: '', createdAt: new Date('2024-12-05') },
];

