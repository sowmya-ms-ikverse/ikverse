import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Sidebar, SidebarProvider, useSidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MessagesModule } from '@/components/messages/MessagesModule';
import { GlobalChatPopups } from '@/components/messages/GlobalChatPopups';
import { SettingsModule } from '@/components/settings/SettingsModule';
import { motion } from 'framer-motion';
import { Token, AuthAPI } from '@/lib/api';
import { transformUser } from '@/lib/apiTransformers';
import { UserProfile } from '@/types/dashboard';
import { CompanySidebar } from '@/components/layout/CompanySidebar';
import { CompanyDashboardModule } from '@/components/company/CompanyDashboardModule';
import { ProjectsModule } from '@/components/company/ProjectsModule';
import { TeamManagementModule } from '@/components/company/TeamManagementModule';
import { DocumentsModule } from '@/components/company/DocumentsModule';
import { BillingModule } from '@/components/company/BillingModule';
import { ReportsModule } from '@/components/company/ReportsModule';

function CompanyMainContent() {
  const { collapsed } = useSidebar();
  const location = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // SEO optimization - private page
  useSEO({
    title: 'Company Dashboard - ikVerse.ai',
    description: 'Company management and project dashboard',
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
      <main>
        <Routes>
          <Route index element={<CompanyDashboardModule />} />
          <Route path="projects" element={<ProjectsModule />} />
          <Route path="team" element={<TeamManagementModule />} />
          <Route path="documents" element={<DocumentsModule />} />
          <Route path="billing" element={<BillingModule />} />
          <Route path="reports" element={<ReportsModule />} />
          <Route path="messages" element={<MessagesModule />} />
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

const CompanyDashboard = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <CompanySidebar />
        <CompanyMainContent />
      </div>
      <GlobalChatPopups />
    </SidebarProvider>
  );
};

export default CompanyDashboard;
