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
import { StaffSidebar } from '@/components/layout/StaffSidebar';
import { StaffDashboardModule } from '@/components/staff/StaffDashboardModule';
import { UserManagementModule } from '@/components/staff/UserManagementModule';
import { CompanyManagementModule } from '@/components/staff/CompanyManagementModule';
import { AnalyticsModule } from '@/components/staff/AnalyticsModule';
import { TicketsModule } from '@/components/staff/TicketsModule';
import { UserRole } from '@/types/auth';

function StaffMainContent() {
  const { collapsed } = useSidebar();
  const location = useLocation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  // SEO optimization - private page
  useSEO({
    title: 'Staff Dashboard - ikVerse.ai',
    description: 'Internal staff management and operations portal',
    robots: 'noindex, follow',
  });


  useEffect(() => {
    const fetchUserAndRole = async () => {
      const token = Token.get();
      if (!token) {
        console.log('[StaffDashboard] No token found');
        setLoading(false);
        return;
      }

      try {
        // Fetch user from /me endpoint
        const userRes = await AuthAPI.me(token);
        console.log('[StaffDashboard] API /me response:', userRes);
        
        const resolvedUser = userRes?.user ?? userRes;
        if (resolvedUser) {
          setUser(transformUser(resolvedUser));
        }
        
        // Get role - try multiple sources in order of precedence
        let role: UserRole | null = null;
        
        // 1. Try localStorage first
        const userData = localStorage.getItem('ik_user');
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            if (parsed.role) {
              role = parsed.role;
              console.log('[StaffDashboard] Role from localStorage:', role);
            }
          } catch (e) {
            console.error('Error parsing localStorage user data:', e);
          }
        }
        
        // 2. Fallback to API response if not in localStorage
        if (!role) {
          // Try nested user object first
          if (userRes?.user?.role) {
            role = (userRes.user.role as string).toLowerCase() as UserRole;
            console.log('[StaffDashboard] Role from API (nested user.role):', role);
          }
          // Then try top-level role
          else if (userRes?.role) {
            role = (userRes.role as string).toLowerCase() as UserRole;
            console.log('[StaffDashboard] Role from API (top-level role):', role);
          }
          // Fallback to resolvedUser
          else if (resolvedUser?.role) {
            role = (resolvedUser.role as string).toLowerCase() as UserRole;
            console.log('[StaffDashboard] Role from resolved user:', role);
          }
        }
        
        console.log('[StaffDashboard] Final resolved role:', role);
        
        if (role) {
          setUserRole(role);
          // Update localStorage with the role
          const storedUser = userData ? JSON.parse(userData) : {};
          localStorage.setItem('ik_user', JSON.stringify({
            ...storedUser,
            role
          }));
        }
      } catch (err) {
        console.error('Error fetching user:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndRole();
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
          {/* Marketing Role Routes */}
          {userRole === 'sales' && (
            <>
              <Route index element={<StaffDashboardModule />} />
              <Route path="leads" element={<StaffDashboardModule />} />
              <Route path="ads" element={<StaffDashboardModule />} />
              <Route path="promos" element={<StaffDashboardModule />} />
              <Route path="referrals" element={<StaffDashboardModule />} />
              <Route path="store" element={<StaffDashboardModule />} />
              <Route path="packages" element={<StaffDashboardModule />} />
              <Route path="tickets" element={<TicketsModule />} />
              <Route path="messages" element={<MessagesModule />} />
              <Route path="settings" element={<SettingsModule />} />
            </>
          )}
          
          {/* Admin Role Routes */}
          {userRole === 'admin' && (
            <>
              <Route index element={<StaffDashboardModule />} />
              <Route path="users" element={<UserManagementModule />} />
              <Route path="companies" element={<CompanyManagementModule />} />
              <Route path="analytics" element={<AnalyticsModule />} />
              <Route path="tickets" element={<TicketsModule />} />
              <Route path="messages" element={<MessagesModule />} />
              <Route path="settings" element={<SettingsModule />} />
            </>
          )}

          {/* Support Role Routes */}
          {userRole === 'support' && (
            <>
              <Route index element={<TicketsModule />} />
              <Route path="tickets" element={<TicketsModule />} />
              <Route path="analytics" element={<AnalyticsModule />} />
              <Route path="messages" element={<MessagesModule />} />
              <Route path="settings" element={<SettingsModule />} />
            </>
          )}

          {/* Fallback Routes */}
          {!userRole && (
            <>
              <Route index element={<StaffDashboardModule />} />
              <Route path="users" element={<UserManagementModule />} />
              <Route path="companies" element={<CompanyManagementModule />} />
              <Route path="analytics" element={<AnalyticsModule />} />
              <Route path="tickets" element={<TicketsModule />} />
              <Route path="messages" element={<MessagesModule />} />
              <Route path="settings" element={<SettingsModule />} />
            </>
          )}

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

const StaffDashboard = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <StaffSidebar />
        <StaffMainContent />
      </div>
      <GlobalChatPopups />
    </SidebarProvider>
  );
};

export default StaffDashboard;
