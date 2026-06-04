import { Link, useLocation } from 'react-router-dom';
import { useSidebar } from './Sidebar';
import { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  Building2,
  MessageSquare,
  Settings,
  FileText,
  Menu,
  X,
  TrendingUp,
  Zap,
  Package,
  Gift,
  Store,
  Percent,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types/auth';
import { Token, AuthAPI } from '@/lib/api';

export function StaffSidebar() {
  const { collapsed, toggleSidebar } = useSidebar();
  const location = useLocation();
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const getUserRole = async () => {
      // 1. Try localStorage first
      const userData = localStorage.getItem('ik_user');
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          if (parsed.role) {
            setUserRole(parsed.role);
            return;
          }
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }

      // 2. Fallback to API if not in localStorage
      try {
        const token = Token.get();
        if (token) {
          const userRes = await AuthAPI.me(token);
          let role: UserRole | null = null;
          
          if (userRes?.user?.role) {
            role = (userRes.user.role as string).toLowerCase() as UserRole;
          } else if (userRes?.role) {
            role = (userRes.role as string).toLowerCase() as UserRole;
          }
          
          if (role) {
            setUserRole(role);
            // Update localStorage
            const storedUser = userData ? JSON.parse(userData) : {};
            localStorage.setItem('ik_user', JSON.stringify({
              ...storedUser,
              role
            }));
          }
        }
      } catch (err) {
        console.error('Error fetching user role:', err);
      }
    };

    getUserRole();
  }, []);

  // Define menu items for different roles
  const getRoleMenuItems = () => {
    switch (userRole) {
      case 'sales':
        return [
          { icon: BarChart3, label: 'Dashboard', path: '/staff/dashboard' },
          { icon: TrendingUp, label: 'Lead Management', path: '/staff/dashboard/leads' },
          { icon: Zap, label: 'Ad Management', path: '/staff/dashboard/ads' },
          { icon: Gift, label: 'Promo Engine', path: '/staff/dashboard/promos' },
          { icon: Percent, label: 'Referral Engine', path: '/staff/dashboard/referrals' },
          { icon: Store, label: 'Store Management', path: '/staff/dashboard/store' },
          { icon: Package, label: 'Credit Packages', path: '/staff/dashboard/packages' },
          { icon: FileText, label: 'My Tickets', path: '/staff/dashboard/tickets' },
          { icon: MessageSquare, label: 'Messages', path: '/staff/dashboard/messages' },
          { icon: Settings, label: 'Settings', path: '/staff/dashboard/settings' },
        ];
      case 'admin':
        return [
          { icon: BarChart3, label: 'Dashboard', path: '/staff/dashboard' },
          { icon: Users, label: 'User Management', path: '/staff/dashboard/users' },
          { icon: Building2, label: 'Companies', path: '/staff/dashboard/companies' },
          { icon: FileText, label: 'Tickets', path: '/staff/dashboard/tickets' },
          { icon: BarChart3, label: 'Analytics', path: '/staff/dashboard/analytics' },
          { icon: MessageSquare, label: 'Messages', path: '/staff/dashboard/messages' },
          { icon: Settings, label: 'Settings', path: '/staff/dashboard/settings' },
        ];
      case 'support':
        return [
          { icon: FileText, label: 'Tickets', path: '/staff/dashboard/tickets' },
          { icon: BarChart3, label: 'Analytics', path: '/staff/dashboard/analytics' },
          { icon: MessageSquare, label: 'Messages', path: '/staff/dashboard/messages' },
          { icon: Settings, label: 'Settings', path: '/staff/dashboard/settings' },
        ];
      default:
        return [
          { icon: BarChart3, label: 'Dashboard', path: '/staff/dashboard' },
          { icon: Users, label: 'User Management', path: '/staff/dashboard/users' },
          { icon: Building2, label: 'Companies', path: '/staff/dashboard/companies' },
          { icon: FileText, label: 'Tickets', path: '/staff/dashboard/tickets' },
          { icon: BarChart3, label: 'Analytics', path: '/staff/dashboard/analytics' },
          { icon: MessageSquare, label: 'Messages', path: '/staff/dashboard/messages' },
          { icon: Settings, label: 'Settings', path: '/staff/dashboard/settings' },
        ];
    }
  };

  const menuItems = getRoleMenuItems();

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={toggleSidebar}
      >
        {collapsed ? <Menu size={20} /> : <X size={20} />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-screen bg-slate-900 text-white transition-all duration-300 z-40',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Logo */}
        <div className="p-4 border-b border-slate-700 h-16 flex items-center">
          <div className="text-2xl font-bold text-blue-500">
            {collapsed ? 'IK' : 'IKVerse'}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2 mt-4">
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )}
                  title={item.label}
                >
                  <Icon size={20} className="shrink-0" />
                  {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 text-xs text-slate-400">
          {!collapsed && <p>IKVerse Operations</p>}
        </div>
      </aside>
    </>
  );
}
