import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useSidebar } from '@/components/layout/Sidebar';
import { ProfileCard } from '@/components/dashboard/ProfileCard';
import { DesignerStatsCards } from './DesignerStatsCards';
import { DesignExpertise } from './DesignExpertise';
import { ActiveProjects } from '@/components/dashboard/ActiveProjects';
import { DesignerDesignLibrary } from './DesignerDesignLibrary';
import { MyDocuments } from '@/components/dashboard/MyDocuments';
import { MyTickets } from '@/components/dashboard/MyTickets';
import { DesignerReviews } from './DesignerReviews';
import { AdPlaceholder } from '@/components/shared/AdPlaceholder';
import { ServiceCities } from './ServiceCities';
import { MyLeads, Lead } from './MyLeads';
import { MyOffers, Offer } from '@/components/designer/MyOffers';
import { HomeownerProfileView } from '@/components/homeowners/HomeownerProfileView';


import { 
  MOCK_DOCUMENTS,
  MOCK_MEETINGS,
  MOCK_TICKETS,
  UserProfile,
  Project,
} from '@/types/dashboard';
import {
  DesignerStats,
  DesignerDesignLibraryItem,
  CustomerReview,
} from '@/types/designer';
import { Token, AuthAPI, DesignerAPI, ProjectAPI, BookingAPI, LibraryAPI, DocumentAPI, TicketAPI } from '@/lib/api';
import { transformUser, transformProject, transformBooking, transformLibraryItem, transformDocument, transformTicket } from '@/lib/apiTransformers';

// Convert designer projects to dashboard Project format for ActiveProjects component
const mapDesignerProjectsToProjects = (designerProjects: any[]): Project[] => {
  return designerProjects.map(p => ({
    id: String(p.id),
    name: p.name || p.projectName || `${p.configuration}, ${p.propertyName}`,
    status: p.status === 'completed' ? 'completed' : 'active',
    progress: p.progress || 0,
    lastUpdated: p.lastUpdated ? new Date(p.lastUpdated) : new Date(),
  }));
};

export function DesignerDashboardModule() {
  const { setActivePage } = useSidebar();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // State for data
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<DesignerStats>({
    completedProjects: 0,
    activeProjects: 0,
    aiCredits: 0,
    leadCredits: 0,
  });
  const [designerProjects, setDesignerProjects] = useState<any[]>([]);
  const [libraryItems, setLibraryItems] = useState<DesignerDesignLibraryItem[]>([]);
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS);
  const [meetings, setMeetings] = useState(MOCK_MEETINGS);
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [overallRating, setOverallRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  // new frontend changes - AG
  const [selectedServiceCities, setSelectedServiceCities] = useState<string[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [viewingLeadProfile, setViewingLeadProfile] = useState<Lead | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  
  // State for UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert for ActiveProjects component
  const projects = mapDesignerProjectsToProjects(designerProjects);

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = Token.get();
      if (!token) {
        setError('Not authenticated');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch all data in parallel
        const [userRes, statsRes, projectsRes, bookingsRes, expertiseRes, reviewsRes, libraryRes, documentsRes, ticketsRes, leadsRes, offersRes, serviceCitiesRes] = await Promise.all([
          AuthAPI.me(token).catch(() => null),
          DesignerAPI.getStats(token).catch(() => null),
          ProjectAPI.getAll(token).catch(() => null),
          BookingAPI.getUpcoming(token).catch(() => null),
          DesignerAPI.getExpertise(token).catch(() => null),
          DesignerAPI.getReviews(token).catch(() => null),
          LibraryAPI.getAll(token, { type: 'render' }).catch(() => null),
          DocumentAPI.getAll(token).catch(() => null),
          TicketAPI.getAll(token).catch(() => null),
          DesignerAPI.getLeads(token).catch(() => null),
          DesignerAPI.getOffers(token).catch(() => null),
          DesignerAPI.getServiceCities(token).catch(() => null),
        ]);

        // Transform and set user data
        if (userRes?.success && userRes?.user) {
          setUser(transformUser(userRes.user));
        } else if (userRes?.user) {
          setUser(transformUser(userRes.user));
        }

        // Set stats
        if (statsRes?.success && statsRes?.stats) {
          setStats(statsRes.stats);
        }

        // Transform and set projects
        if (projectsRes?.success && projectsRes?.projects) {
          setDesignerProjects(projectsRes.projects);
        } else if (projectsRes?.projects) {
          setDesignerProjects(projectsRes.projects);
        }

        // Transform and set bookings
        if (bookingsRes?.success && bookingsRes?.meetings) {
          setMeetings(bookingsRes.meetings.map(transformBooking));
        } else if (bookingsRes?.meetings) {
          setMeetings(bookingsRes.meetings.map(transformBooking));
        }

        // Set expertise
        if (expertiseRes?.success && expertiseRes?.expertise) {
          setSelectedExpertise(expertiseRes.expertise);
        }

        // Set reviews (transform dates from strings to Date objects)
        if (reviewsRes?.success) {
          const transformedReviews = (reviewsRes.reviews || []).map((r: any) => ({
            ...r,
            date: r.date ? new Date(r.date) : new Date(),
          }));
          setReviews(transformedReviews);
          setOverallRating(reviewsRes.overallRating || 0);
          setTotalReviews(reviewsRes.totalReviews || 0);
        }

        // Transform and set library items
        if (libraryRes?.success && libraryRes?.items) {
          const transformed = libraryRes.items.map((item: any) => ({
            id: String(item.id),
            title: item.title,
            type: item.type === 'executed' ? 'executed' : (item.type === 'favorite' ? 'favorite' : 'render'),
            thumbnail: item.thumbnail || '',
            createdAt: new Date(item.createdAt),
          }));
          setLibraryItems(transformed);
        } else if (libraryRes?.items) {
          const transformed = libraryRes.items.map((item: any) => ({
            id: String(item.id),
            title: item.title,
            type: item.type === 'executed' ? 'executed' : (item.type === 'favorite' ? 'favorite' : 'render'),
            thumbnail: item.thumbnail || '',
            createdAt: new Date(item.createdAt),
          }));
          setLibraryItems(transformed);
        }

        if (documentsRes?.success && Array.isArray(documentsRes.documents)) {
          setDocuments(documentsRes.documents.map(transformDocument));
        } else if (documentsRes?.documents) {
          setDocuments(documentsRes.documents.map(transformDocument));
        } else if (!documentsRes) {
          setDocuments(MOCK_DOCUMENTS);
        }

        if (ticketsRes?.success && Array.isArray(ticketsRes.tickets)) {
          setTickets(ticketsRes.tickets.map(transformTicket));
        } else if (ticketsRes?.tickets) {
          setTickets(ticketsRes.tickets.map(transformTicket));
        } else if (!ticketsRes) {
          setTickets(MOCK_TICKETS);
        }

          if (leadsRes?.success && Array.isArray(leadsRes.leads)) {
            const transformedLeads = leadsRes.leads.map((lead: any) => ({
              id: String(lead.homeownerId ?? lead.id ?? ''),
              name: lead.name || 'Unknown',
              city: lead.location || lead.city || 'Unknown',
              createdAt: lead.assignedAt ? new Date(lead.assignedAt) : new Date(),
            }));
            const unique = Array.from(
              new Map(transformedLeads.map((lead) => [lead.id, lead])).values()
            );
            setLeads(unique);
          }

        if (offersRes?.success && Array.isArray(offersRes.offers)) {
          const transformedOffers: Offer[] = offersRes.offers.map((offer: any) => {
            const title = offer.title || 'Offer';
            let type: Offer['type'] = 'discount';
            if (title.toLowerCase().includes('consultation')) type = 'free-consultation';
            else if (offer.discountType === 'FIXED') type = 'bundle';
            else if (offer.discountType === 'PERCENT') type = 'seasonal';
            return {
              id: String(offer.id),
              title,
              description: offer.description || '',
              discount: offer.badgeText || undefined,
              validTill: offer.endAt ? new Date(offer.endAt) : new Date(),
              type,
            };
          });
          setOffers(transformedOffers);
        }

        if (serviceCitiesRes?.success && Array.isArray(serviceCitiesRes.cities)) {
          setSelectedServiceCities(serviceCitiesRes.cities);
        }
      } catch (err: any) {
        console.error('Error fetching designer dashboard data:', err);
        setError(err?.message || 'Failed to load dashboard data');
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleEditProfile = () => {
    setActivePage('settings');
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const token = Token.get();
      if (!token) return;

      try {
        // Upload avatar
        const { UserAPI } = await import('@/lib/api');
        const res = await UserAPI.uploadAvatar(file, token);
        
        if (res?.avatar && user) {
          setUser({ ...user, avatar: res.avatar });
          toast({
            title: "Profile Picture Updated",
            description: "Your profile picture has been changed successfully.",
          });
        }
      } catch (err: any) {
        toast({
          title: "Error",
          description: err?.message || "Failed to update profile picture",
          variant: 'destructive',
        });
      }
    }
  };

  const handleExpertiseChange = async (styles: string[]) => {
    const token = Token.get();
    if (!token) return;

    try {
      const res = await DesignerAPI.updateExpertise(styles, token);
      if (res?.success) {
        setSelectedExpertise(styles);
        toast({
          title: "Expertise Updated",
          description: "Your design expertise has been saved.",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update expertise",
        variant: 'destructive',
      });
    }
  };

   const handleServiceCitiesChange = async (cities: string[]) => {
    const token = Token.get();
    if (!token) return;

    try {
      const res = await DesignerAPI.updateServiceCities(cities, token);
      if (res?.success) {
        setSelectedServiceCities(res.cities || cities);
        toast({
          title: "Service Cities Updated",
          description: "Your service areas have been saved.",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update service cities",
        variant: 'destructive',
      });
    }
  };

  const handleViewLeadProfile = (lead: Lead) => {
    setViewingLeadProfile(lead);
  };

  const handleBackFromLeadProfile = () => {
    setViewingLeadProfile(null);
  };

  const handleViewAllProjects = () => {
    setActivePage('projects');
    navigate('/dashboard/projects');
  };

  useEffect(() => {
    if (viewingLeadProfile) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [viewingLeadProfile]);

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">Error Loading Dashboard</h2>
            <p className="text-muted-foreground">{error || 'User not found'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (viewingLeadProfile) {
    return (
      <HomeownerProfileView
        homeowner={{
          id: viewingLeadProfile.id,
          name: viewingLeadProfile.name,
          location: viewingLeadProfile.city,
        }}
        onBack={handleBackFromLeadProfile}
      />
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Hidden file input for avatar upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        className="hidden"
      />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground mt-1">Here's an overview of your design business</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Profile */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <ProfileCard 
              user={user} 
              upcomingMeetings={meetings}
              onEditProfile={handleEditProfile}
            />

              {/* Ad Placeholder under Upcoming Meetings */}
            <AdPlaceholder />

          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Stats */}
            <DesignerStatsCards 
              completedProjects={stats.completedProjects}
              activeProjects={stats.activeProjects}
              aiCredits={stats.aiCredits}
              leadCredits={stats.leadCredits}
            />

            {/* Design Expertise */}
            <DesignExpertise 
              selectedStyles={selectedExpertise}
              onStylesChange={handleExpertiseChange}
            />

             {/* Service Cities */}
            <ServiceCities 
              selectedCities={selectedServiceCities}
              onCitiesChange={handleServiceCitiesChange}
            />

            {/* Two Column Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Active Projects */}
              <ActiveProjects 
                projects={projects}
                onViewAll={handleViewAllProjects}
              />

              {/* Design Library with Designer tabs */}
              <DesignerDesignLibrary 
                items={libraryItems}
              />
            </div>

            {/* Documents and Tickets Row */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* My Documents */}
              <MyDocuments 
                documents={documents}
                onViewAll={() => toast({ title: "Coming Soon", description: "Documents view will be available soon." })}
                onUploadDocument={() => toast({ title: "Coming Soon", description: "Document upload will be available soon." })}
              />

              {/* My Tickets */}
              <MyTickets 
                tickets={tickets}
                onCreateTicket={() => {
                  navigate('/dashboard/settings');
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('setSettingsTab', { detail: 'support' }));
                  }, 100);
                }}
              />
            </div>

             <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* My Leads */}
              <MyLeads 
                leads={leads}
                onViewAll={() => toast({ title: "Coming Soon", description: "All leads view will be available soon." })}
                onViewProfile={handleViewLeadProfile}
              />

              {/* My Offers */}
              <MyOffers 
                offers={offers}
                onViewAll={() => toast({ title: "Coming Soon", description: "All offers view will be available soon." })}
              />
            </div>

            {/* Customer Reviews Section */}
            <DesignerReviews 
              reviews={reviews}
              overallRating={overallRating}
              totalReviews={totalReviews}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

