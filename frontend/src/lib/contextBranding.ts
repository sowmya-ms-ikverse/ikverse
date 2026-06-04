import { UserContext } from '@/lib/context';

export type ContextType = 'freelance' | 'staff' | 'company';

export interface ContextBranding {
  context: UserContext;
  bgColor: string;
  title: string;
  subtitle: string;
  mainHeading: string;
  iconType: 'home' | 'building' | 'briefcase';
}

export const CONTEXT_BRANDING: Record<UserContext, ContextBranding> = {
  freelance: {
    context: 'freelance',
    bgColor: '#1156ff',
    title: 'Transform Your Space with AI',
    subtitle: 'Join ikVerse.ai to experience the future of interior design. Connect with top designers, get AI-powered renders, and bring your dream home to life.',
    mainHeading: 'Your Home Interiors\nsupercharged by\nikVerse.ai',
    iconType: 'home',
  },
  staff: {
    context: 'staff',
    bgColor: '#1156ff',
    title: 'IKVerse Operations Dashboard',
    subtitle: 'Manage projects, support customers, and coordinate with internal teams. Access your admin tools and operational resources.',
    mainHeading: 'Manage Operations\nwith IKVerse\nTeam Portal',
    iconType: 'building',
  },
  company: {
    context: 'company',
    bgColor: '#1156ff',
    title: 'Company Partner Portal',
    subtitle: 'Manage your projects, teams, and deliverables. Collaborate seamlessly with IKVerse specialists and track progress.',
    mainHeading: 'Partner Portal\nfor Seamless\nProject Collaboration',
    iconType: 'briefcase',
  },
};

export function getBrandingForContext(context: UserContext): ContextBranding {
  return CONTEXT_BRANDING[context] || CONTEXT_BRANDING.freelance;
}
