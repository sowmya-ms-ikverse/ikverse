import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useSidebar } from '@/components/layout/Sidebar';
import { ProfileCard } from './ProfileCard';
import { StatsCards } from './StatsCards';
import { DesignPreferencesQuiz } from './DesignPreferencesQuiz';
import { ActiveProjects } from './ActiveProjects';
import { DesignLibrary } from './DesignLibrary';
import { MyProperties } from './MyProperties';
import { MyDocuments } from './MyDocuments';
import { MyTickets } from './MyTickets';
import { MyOffers } from './MyOffers';
import { AdPlaceholder } from '@/components/shared/AdPlaceholder';
import { 
  MOCK_LIBRARY_ITEMS, 
  MOCK_PROPERTIES,
  MOCK_DOCUMENTS,
  MOCK_TICKETS,
  DESIGN_STYLES,
  DesignPreference,
  UserProfile,
  Project,
  UpcomingMeeting,
  Property,
  UserDocument,
  Offer
} from '@/types/dashboard';
import { Token, AuthAPI, DashboardAPI, ProjectAPI, BookingAPI, PropertyAPI, DocumentAPI, TicketAPI, UserAPI, LibraryAPI, HomeownerAPI } from '@/lib/api';
import { transformUser, transformProject, transformBooking, transformProperty, transformDocument, transformTicket, transformLibraryItem } from '@/lib/apiTransformers';

interface DesignAnalysis {
  selected_styles?: string[];
  primary_style?: string;
  secondary_styles?: string[];
  style_scores?: Array<{ style: string; score: number }>;
  room_preferences?: string[];
  color_palette?: string[];
  key_elements?: string[];
  style_personality?: string;
  confidence?: number;
}

export function DashboardModule() {
  const { setActivePage } = useSidebar();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Mock Data
  const MOCK_STATS = {
    totalProjects: 2,
    activeProjects: 1,
    completedProjects: 1,
    credits: 10,
  };

  const MOCK_PROJECTS: Project[] = [
    {
      id: '1',
      name: 'Living Room Renovation',
      status: 'active' as const,
      progress: 65,
      lastUpdated: new Date(2024, 11, 15),
      thumbnail: undefined,
    },
  ];

  const MOCK_LIBRARY_ITEMS_DATA = [
    {
      id: '1',
      title: 'Modern Living',
      type: 'render' as const,
      thumbnail: undefined,
      createdAt: new Date(2024, 11, 10),
      albumId: 1,
    },
    {
      id: '2',
      title: 'Minimalist Style',
      type: 'moodboard' as const,
      thumbnail: undefined,
      createdAt: new Date(2024, 11, 8),
      albumId: 2,
    },
  ];

  const MOCK_PROPERTIES_DATA: Property[] = [
    {
      id: '1',
      name: 'Rajapushpa Provincia',
      configuration: '3BHK',
      propertyType: 'new-flat' as const,
      city: 'Hyderabad',
      possessionStatus: 'in-hand' as const,
    },
  ];

  const MOCK_DOCUMENTS_DATA: UserDocument[] = [
    {
      id: '1',
      name: 'Living Room BOQ',
      type: 'boq' as const,
      uploadedAt: new Date(2024, 11, 10),
    },
  ];

  const MOCK_TICKETS_DATA = [
    {
      id: '1',
      title: 'Design Consultation Booking',
      status: 'open' as const,
      priority: 'high' as const,
      createdAt: new Date(2024, 11, 15),
      lastUpdated: new Date(2024, 11, 15),
    },
  ];

  const MOCK_OFFERS_DATA: Offer[] = [];

  const MOCK_MEETINGS: UpcomingMeeting[] = [
    {
      id: '1',
      title: 'Design Consultation',
      date: new Date(2024, 11, 22),
      time: '10:00 AM',
      with: 'Rahul Designer',
      type: 'consultation' as const,
    },
    {
      id: '2',
      title: 'Site Visit',
      date: new Date(2024, 11, 24),
      time: '3:00 PM',
      with: 'Project Manager',
      type: 'site-visit' as const,
    },
  ];
  
  // State for data
  const [user, setUser] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [meetings, setMeetings] = useState<UpcomingMeeting[]>(MOCK_MEETINGS);
  const [stats, setStats] = useState(MOCK_STATS);
  
  // State for UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State for library items
  const [libraryItems, setLibraryItems] = useState<typeof MOCK_LIBRARY_ITEMS>(MOCK_LIBRARY_ITEMS_DATA);
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES_DATA);
  const [documents, setDocuments] = useState<UserDocument[]>(MOCK_DOCUMENTS_DATA);
  const [tickets, setTickets] = useState<typeof MOCK_TICKETS>(MOCK_TICKETS_DATA);
  const [offers, setOffers] = useState<Offer[]>(MOCK_OFFERS_DATA);
  const [designPreferences, setDesignPreferences] = useState<DesignPreference[]>(DESIGN_STYLES);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [designAnalysis, setDesignAnalysis] = useState<DesignAnalysis | null>(null);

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
        const [userRes, statsRes, projectsRes, bookingsRes, propertiesRes] = await Promise.all([
          AuthAPI.me(token).catch(() => null),
          DashboardAPI.getStats(token).catch(() => null),
          ProjectAPI.getAll(token).catch(() => null),
          BookingAPI.getUpcoming(token).catch(() => null),
          PropertyAPI.getAll(token).catch(() => null),
        ]);

        // Transform and set user data
        if (userRes) {
          try {
            const transformedUser = transformUser(userRes);
            setUser(transformedUser);
          } catch (transformErr) {
            console.error('Error transforming user:', transformErr, 'Original userRes:', userRes);
            // Try to use the data as-is if transform fails
            setUser({
              id: userRes.id?.toString() || userRes.user_id?.toString() || '1',
              name: `${userRes.first_name || ''} ${userRes.last_name || ''}`.trim() || 'User',
              email: userRes.email || '',
              phone: userRes.mobile_number || userRes.phone || '',
              location: userRes.city || userRes.location || '',
              avatar: userRes.avatar_url || userRes.avatar,
              role: (userRes.role && typeof userRes.role === 'string') ? userRes.role.toLowerCase() === 'homeowner' ? 'homeowner' : 'homeowner' : 'homeowner',
              joinedDate: userRes.created_at ? new Date(userRes.created_at) : new Date(),
            });
          }
        }

        // Set stats
        if (statsRes?.success && statsRes?.stats) {
          setStats(statsRes.stats);
        }

        // Transform and set projects
        if (projectsRes?.success && projectsRes?.projects) {
          setProjects(projectsRes.projects.map(transformProject));
        } else if (projectsRes?.projects) {
          setProjects(projectsRes.projects.map(transformProject));
        }

        // Transform and set bookings
        if (bookingsRes?.success && bookingsRes?.bookings) {
          setMeetings(bookingsRes.bookings.map(transformBooking));
        } else if (bookingsRes?.bookings) {
          setMeetings(bookingsRes.bookings.map(transformBooking));
        }

        // Transform and set properties
        if (propertiesRes?.success && propertiesRes?.properties) {
          setProperties(propertiesRes.properties.map(transformProperty));
        } else if (propertiesRes?.properties) {
          setProperties(propertiesRes.properties.map(transformProperty));
        }

        // Fetch documents
        const documentsRes = await DocumentAPI.getAll(token).catch(() => null);
        if (documentsRes?.success && documentsRes?.documents) {
          setDocuments(documentsRes.documents.map(transformDocument));
        } else if (documentsRes?.documents) {
          setDocuments(documentsRes.documents.map(transformDocument));
        }

        // Fetch tickets
        const ticketsRes = await TicketAPI.getAll(token).catch(() => null);
        if (ticketsRes?.success && ticketsRes?.tickets) {
          setTickets(ticketsRes.tickets.map(transformTicket));
        } else if (ticketsRes?.tickets) {
          setTickets(ticketsRes.tickets.map(transformTicket));
        } else {
          // Fallback to empty array if no tickets
          setTickets([]);
        }

        // Fetch library items
        const libraryRes = await LibraryAPI.getAll(token).catch(() => null);
        if (libraryRes?.success && libraryRes?.items) {
          setLibraryItems(libraryRes.items.map(transformLibraryItem));
        } else if (libraryRes?.items) {
          setLibraryItems(libraryRes.items.map(transformLibraryItem));
        } else {
          // Fallback to empty array if no library items
          setLibraryItems([]);
        }

        // Fetch design preferences
        const preferencesRes = await UserAPI.getPreferences(token).catch(() => null);
        if (preferencesRes?.success) {
          setDesignPreferences(preferencesRes.preferences || DESIGN_STYLES);
          setQuizCompleted(preferencesRes.quizCompleted || false);
          setSelectedStyles(preferencesRes.selectedStyles || []);
          setDesignAnalysis(preferencesRes.analysis || null);
        }

        // Fetch offers
        const offersRes = await HomeownerAPI.getOffers(token).catch(() => null);
        if (offersRes?.success && offersRes?.offers) {
          const mapped = offersRes.offers.map((o: any) => ({
            ...o,
            startAt: o.startAt ? new Date(o.startAt) : null,
            endAt: o.endAt ? new Date(o.endAt) : null,
            createdAt: o.createdAt ? new Date(o.createdAt) : undefined,
            updatedAt: o.updatedAt ? new Date(o.updatedAt) : undefined,
          }));
          setOffers(mapped);
        } else {
          setOffers([]);
        }

      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message || 'Failed to load dashboard data');
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data. Please refresh the page.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [toast]);

  const totalProjects = stats.totalProjects || projects.length;
  const activeProjects = stats.activeProjects || projects.filter(p => p.status === 'active').length;
  const completedProjects = stats.completedProjects || projects.filter(p => p.status === 'completed').length;

  const handleEditProfile = () => {
    setActivePage('settings');
  };


  const handleQuizComplete = async (styles: string[], analysis?: DesignAnalysis | null) => {
    setSelectedStyles(styles);
    setQuizCompleted(true);
    if (analysis) {
      setDesignAnalysis(analysis);
    }
    
    // Update design preferences based on quiz
    setDesignPreferences(prev => 
      prev.map(p => ({
        ...p,
        selected: styles.includes(p.id)
      }))
    );

    // Refresh preferences from API to get latest state
    const token = Token.get();
    if (token) {
      try {
        const preferencesRes = await UserAPI.getPreferences(token);
        if (preferencesRes?.success) {
          setDesignPreferences(preferencesRes.preferences || DESIGN_STYLES);
          setDesignAnalysis(preferencesRes.analysis || analysis || null);
        }
      } catch (err) {
        console.error('Error refreshing preferences:', err);
      }
    }
  };

  const handleViewAllProjects = () => {
    setActivePage('projects');
    navigate('/dashboard/projects');
  };

  // Loading state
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

  // Error state - only show error if there's an actual error, not just missing user
  if (error) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">Error Loading Dashboard</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Use mock data if user is not available (for development/fallback)
  const MOCK_USER: UserProfile = {
    id: '1',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '+91 98765 43210',
    location: 'Mumbai, Maharashtra',
    avatar: '',
    role: 'homeowner',
    joinedDate: new Date('2024-01-15'),
  };

  // Merge API data with mock data - use real values where available
  const displayUser: UserProfile = {
    id: user?.id || MOCK_USER.id,
    name: user?.name || MOCK_USER.name,
    email: user?.email || MOCK_USER.email,
    phone: user?.phone || MOCK_USER.phone,
    location: user?.location || MOCK_USER.location,
    avatar: user?.avatar || MOCK_USER.avatar,
    role: user?.role || MOCK_USER.role,
    joinedDate: user?.joinedDate || MOCK_USER.joinedDate,
  };

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Welcome back, {displayUser.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground mt-1">Here's an overview of your design journey</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Profile */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <ProfileCard 
              user={displayUser} 
              upcomingMeetings={meetings}
              onEditProfile={handleEditProfile}
            />

            <AdPlaceholder />
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Stats */}
            <StatsCards 
              totalProjects={totalProjects}
              activeProjects={activeProjects}
              completedProjects={completedProjects}
              credits={stats.credits}
            />

            {/* Design Preferences Quiz */}
            <DesignPreferencesQuiz 
              onComplete={handleQuizComplete}
              isCompleted={quizCompleted}
              selectedStyles={selectedStyles}
              analysis={designAnalysis}
            />

            {/* Two Column Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Active Projects */}
              <ActiveProjects 
                projects={projects}
                onViewAll={handleViewAllProjects}
              />

              {/* Design Library */}
              <DesignLibrary 
                items={libraryItems}
                onRefresh={async () => {
                  // Refresh library items
                  const token = Token.get();
                  if (token) {
                    try {
                      const libraryRes = await LibraryAPI.getAll(token);
                      if (libraryRes?.success && libraryRes?.items) {
                        setLibraryItems(libraryRes.items.map(transformLibraryItem));
                      } else if (libraryRes?.items) {
                        setLibraryItems(libraryRes.items.map(transformLibraryItem));
                      }
                    } catch (err) {
                      console.error('Error refreshing library items:', err);
                    }
                  }
                }}
              />
            </div>

            {/* Second Row of Tiles */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* My Properties */}
              <MyProperties 
                properties={properties}
                onPropertyAdded={async () => {
                  // Refresh properties list
                  const token = Token.get();
                  if (token) {
                    try {
                      const propertiesRes = await PropertyAPI.getAll(token);
                      if (propertiesRes?.success && propertiesRes?.properties) {
                        setProperties(propertiesRes.properties.map(transformProperty));
                      } else if (propertiesRes?.properties) {
                        setProperties(propertiesRes.properties.map(transformProperty));
                      }
                    } catch (err) {
                      console.error('Error refreshing properties:', err);
                    }
                  }
                }}
              />

              {/* My Documents */}
              <MyDocuments 
                documents={documents}
                onViewAll={() => {}}
                onUploadDocument={async () => {
                  // Refresh documents list
                  const token = Token.get();
                  if (token) {
                    try {
                      const documentsRes = await DocumentAPI.getAll(token);
                      if (documentsRes?.success && documentsRes?.documents) {
                        setDocuments(documentsRes.documents.map(transformDocument));
                      } else if (documentsRes?.documents) {
                        setDocuments(documentsRes.documents.map(transformDocument));
                      }
                    } catch (err) {
                      console.error('Error refreshing documents:', err);
                    }
                  }
                }}
              />
            </div>

            {/* Third Row - Tickets and Offers */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/*
                Route Create Ticket / View All to Settings -> Support tab
              */}
              <MyTickets 
                tickets={tickets}
                onCreateTicket={() => {
                  navigate('/dashboard/settings');
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('setSettingsTab', { detail: 'support' }));
                  }, 100);
                }}
              />
              <MyOffers 
                offers={offers}
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
