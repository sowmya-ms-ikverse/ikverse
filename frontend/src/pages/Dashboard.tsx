import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Sidebar, SidebarProvider, useSidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { PriceEstimator } from '@/components/estimator/PriceEstimator';
import { VastuAnalyser } from '@/components/vastu/VastuAnalyser';
import { BookingsModule } from '@/components/bookings/BookingsModule';
import { DesignerBookingsModule } from '@/components/bookings/DesignerBookingsModule';
import { MessagesModule } from '@/components/messages/MessagesModule';
import { GlobalChatPopups } from '@/components/messages/GlobalChatPopups';
import { OrdersModule } from '@/components/orders/OrdersModule';
import { AIRendersModule } from '@/components/aiRenders/AIRendersModule';
import { SettingsModule } from '@/components/settings/SettingsModule';
import { DashboardModule } from '@/components/dashboard/DashboardModule';
import { DesignerDashboardModule } from '@/components/designer/DesignerDashboardModule';
import { DesignerMyProjectsModule } from '@/components/designer/DesignerMyProjectsModule';
import { DesignerSearchModule } from '@/components/designers/DesignerSearchModule';
import { MyProjectsModule } from '@/components/projects/MyProjectsModule';
import { FactoryDashboardModule } from '@/components/factory/FactoryDashboardModule';
import { FactoryProjectsModule } from '@/components/factory/FactoryProjectsModule';
import { FactoryOrdersModule } from '@/components/factory/FactoryOrdersModule';
import { FactoryOnboardingModal } from '@/components/factory/FactoryOnboardingModal';
import { motion } from 'framer-motion';
import { Token, AuthAPI } from '@/lib/api';
import { transformUser } from '@/lib/apiTransformers';
import { UserProfile } from '@/types/dashboard';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import StaffDashboard from './StaffDashboard';
import CompanyDashboard from './CompanyDashboard';

function MainContent() {
  const { collapsed } = useSidebar();
  const location = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFactoryOnboarding, setShowFactoryOnboarding] = useState(false);
  const [factoryOnboardingKey, setFactoryOnboardingKey] = useState<string | null>(null);

  // SEO optimization - private page
  useSEO({
    title: 'Dashboard - ikVerse.ai',
    description: 'Manage your interior design projects, bookings, and orders',
    robots: 'noindex, follow',
  });

  useEffect(() => {
    const fetchUser = async () => {
      const token = Token.get();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userRes = await AuthAPI.me(token);
        if (userRes?.success && userRes?.user) {
          setUser(transformUser(userRes.user));
        } else if (userRes?.user) {
          setUser(transformUser(userRes.user));
        }
      } catch (err) {
        console.error('Error fetching user:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const isDesigner = user?.role === 'designer';
  const isFactory = user?.role === 'factory';

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'factory') {
      setShowFactoryOnboarding(false);
      setFactoryOnboardingKey(null);
      return;
    }
    const userId = user?.id ? String(user.id) : '';
    const key = userId ? `ik_factory_onboarding_pending_${userId}` : 'ik_factory_onboarding_pending';
    const pending =
      (typeof window !== 'undefined' && localStorage.getItem(key) === 'true') ||
      (typeof window !== 'undefined' && localStorage.getItem('ik_factory_onboarding_pending') === 'true');
    setFactoryOnboardingKey(key);
    setShowFactoryOnboarding(!!pending);
  }, [user]);

  if (loading) {
    return (
      <motion.div 
        className="flex-1 min-h-screen"
        initial={false}
        animate={{ marginLeft: collapsed ? 80 : 260 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        <Header />
        <main>
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        </main>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="flex-1 min-h-screen"
      initial={false}
      animate={{ marginLeft: collapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <Header />
      {isFactory && (
        <FactoryOnboardingModal
          open={showFactoryOnboarding}
          onComplete={() => {
            if (typeof window !== 'undefined') {
              if (factoryOnboardingKey) {
                localStorage.removeItem(factoryOnboardingKey);
              }
              localStorage.removeItem('ik_factory_onboarding_pending');
            }
            setShowFactoryOnboarding(false);
          }}
        />
      )}
      <main>
        <Routes>
          <Route index element={
            isFactory ? <FactoryDashboardModule /> :
            isDesigner ? <DesignerDashboardModule /> : 
            <DashboardModule />
          } />
          <Route path="projects" element={
            isFactory ? <FactoryProjectsModule /> :
            isDesigner ? <DesignerMyProjectsModule /> : 
            <MyProjectsModule />
          } />
          <Route path="price-estimator" element={<PriceEstimator />} />
          <Route path="vastu-analyser" element={<VastuAnalyser />} />
          <Route path="bookings" element={
            <div className="p-6 lg:p-8">
              {isDesigner ? <DesignerBookingsModule /> : <BookingsModule />}
            </div>
          } />
          <Route path="messages" element={<MessagesModule />} />
          <Route path="orders" element={
            isFactory ? <FactoryOrdersModule /> : <OrdersModule />
          } />
          <Route path="ai-renders" element={<AIRendersModule />} />
          <Route path="gemini-ai" element={
            <div className="p-6 lg:p-8">
              <AIRendersModule />
            </div>
          } />
          <Route path="designer-search" element={<DesignerSearchModule />} />
          <Route path="settings" element={<SettingsModule />} />
          <Route path="*" element={
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-foreground mb-2">Page Not Found</h2>
                <p className="text-muted-foreground">This page doesn't exist.</p>
              </div>
            </div>
          } />
        </Routes>
      </main>
    </motion.div>
  );
}

const Dashboard = () => {
  // Detect context from current URL
  const context = detectContextFromUrl(window.location.href) as UserContext;

  // Route to appropriate dashboard based on context
  if (context === 'staff') {
    return <StaffDashboard />;
  }

  if (context === 'company') {
    return <CompanyDashboard />;
  }

  // Default: Freelancer Dashboard
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <MainContent />
      </div>
      <GlobalChatPopups />
    </SidebarProvider>
  );
};

export default Dashboard;

