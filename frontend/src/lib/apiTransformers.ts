import { UserProfile, Project, UpcomingMeeting, Property, UserDocument, SupportTicket, DesignLibraryItem } from '@/types/dashboard';

/**
 * Maps backend role to frontend role string
 * Handles both string and number formats
 */
export function mapRoleToFrontend(role: any): 'homeowner' | 'designer' | 'factory' | 'contractor' | 'admin' {
  if (typeof role === 'string') {
    const roleMap: Record<string, 'homeowner' | 'designer' | 'factory' | 'contractor' | 'admin'> = {
      'homeowner': 'homeowner',
      'HOMEOWNER': 'homeowner',
      'designer': 'designer',
      'DESIGNER': 'designer',
      'factory': 'factory',
      'FACTORY': 'factory',
      'factory_owner': 'factory',
      'FACTORY_OWNER': 'factory',
      '1': 'homeowner',
      '2': 'designer',
      '3': 'factory',
    };
    return roleMap[role] || 'homeowner';
  }
  
  const roleMap: Record<number, 'homeowner' | 'designer' | 'factory' | 'contractor' | 'admin'> = {
    1: 'homeowner',
    2: 'designer',
    3: 'factory',
  };
  return roleMap[role] || 'homeowner';
}

/**
 * Transforms backend user data to frontend UserProfile format
 */
export function transformUser(backendUser: any): UserProfile {
  // Build name from first_name and last_name if name is not provided
  let name = backendUser.name;
  if (!name) {
    const firstName = backendUser.first_name || '';
    const lastName = backendUser.last_name || '';
    name = `${firstName} ${lastName}`.trim() || 'User';
  }

  // Get phone - handle both phone and mobile_number fields
  const phone = backendUser.phone || backendUser.mobile_number || backendUser.mobile || '';

  // Get location/city
  const location = backendUser.location || backendUser.city || '';

  return {
    id: String(backendUser.id),
    name: name,
    email: backendUser.email || '',
    phone: phone,
    location: location,
    avatar: backendUser.avatar || backendUser.avatar_url || undefined,
    role: mapRoleToFrontend(backendUser.role),
    joinedDate: new Date(backendUser.joinedDate || backendUser.created_at || backendUser.createdAt),
  };
}

/**
 * Transforms backend project data to frontend Project format
 */
export function transformProject(backendProject: any): Project {
  return {
    id: String(backendProject.id),
    name: backendProject.name,
    status: backendProject.status as 'active' | 'completed' | 'on-hold',
    progress: backendProject.progress || 0,
    lastUpdated: new Date(backendProject.lastUpdated || backendProject.updatedAt),
    thumbnail: backendProject.thumbnail || undefined,
  };
}

/**
 * Transforms backend booking data to frontend UpcomingMeeting format
 */
export function transformBooking(backendBooking: any): UpcomingMeeting {
  return {
    id: String(backendBooking.id),
    title: backendBooking.title,
    date: new Date(backendBooking.date),
    time: backendBooking.time,
    with: backendBooking.with,
    type: backendBooking.type as 'consultation' | 'site-visit' | 'review',
  };
}

/**
 * Transforms backend property data to frontend Property format
 */
export function transformProperty(backendProperty: any): Property {
  return {
    id: String(backendProperty.id),
    name: backendProperty.name,
    addressLine1: backendProperty.addressLine1 || undefined,
    city: backendProperty.city,
    state: backendProperty.state || undefined,
    pincode: backendProperty.pincode || undefined,
    configuration: backendProperty.configuration,
    propertyType: backendProperty.propertyType as 'new-flat' | 'resale' | 'villa' | 'independent-house',
    possessionStatus: backendProperty.possessionStatus as 'in-hand' | 'due-30' | 'due-90' | 'under-construction',
    floorplanUrl: backendProperty.floorplanUrl || undefined,
  };
}

/**
 * Transforms backend document data to frontend UserDocument format
 */
export function transformDocument(backendDocument: any): UserDocument {
  return {
    id: String(backendDocument.id),
    name: backendDocument.name,
    type: backendDocument.type as 'boq' | 'warranty' | 'handover-checklist' | 'invoice' | 'other',
    uploadedAt: new Date(backendDocument.uploadedAt),
    fileUrl: backendDocument.fileUrl || undefined,
  };
}

/**
 * Transforms backend ticket data to frontend SupportTicket format
 */
export function transformTicket(backendTicket: any): SupportTicket {
  return {
    id: String(backendTicket.id),
    title: backendTicket.title,
    status: backendTicket.status as 'open' | 'in-progress' | 'closed',
    priority: backendTicket.priority as 'low' | 'medium' | 'high',
    createdAt: new Date(backendTicket.createdAt),
    lastUpdated: new Date(backendTicket.lastUpdated || backendTicket.createdAt),
  };
}

/**
 * Transforms backend library item data to frontend DesignLibraryItem format
 */
export function transformLibraryItem(backendItem: any): DesignLibraryItem {
  return {
    id: String(backendItem.id),
    title: backendItem.title,
    type: backendItem.type as 'render' | 'moodboard' | 'favorite',
    thumbnail: backendItem.thumbnail || '',
    createdAt: new Date(backendItem.createdAt),
  };
}


