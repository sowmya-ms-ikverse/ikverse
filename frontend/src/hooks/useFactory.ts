import { Token } from '@/lib/api';

export interface MachineryWithCount {
  type: string;
  count: number;
}

export interface FactoryOnboardingData {
  factory_name: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  pincode: string;
  gst_number: string;
  gst_certificate_url?: string;
  stakeholder_name: string;
  stakeholder_email: string;
  stakeholder_phone: string;
  pm_name: string;
  pm_email: string;
  pm_phone: string;
  procurement_name: string;
  procurement_email: string;
  procurement_phone: string;
  has_site_visit_team: boolean;
  has_installation_team: boolean;
  machinery: string[];
  machinery_with_count: MachineryWithCount[];
}

const getUserId = () => {
  try {
    const stored = localStorage.getItem('ik_user');
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return String(parsed?.id ?? parsed?._id ?? '');
  } catch {
    return null;
  }
};

export function useFactory() {
  const uploadGstCertificate = async (file: File): Promise<string | null> => {
    const token = Token.get();
    if (!token) {
      return null;
    }

    try {
      // Placeholder local URL until backend endpoint is available.
      return URL.createObjectURL(file);
    } catch {
      return null;
    }
  };

  const completeOnboarding = async (data: FactoryOnboardingData): Promise<boolean> => {
    try {
      const userId = getUserId();
      const key = userId ? `ik_factory_onboarding_data_${userId}` : 'ik_factory_onboarding_data';
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  };

  return {
    completeOnboarding,
    uploadGstCertificate,
  };
}

