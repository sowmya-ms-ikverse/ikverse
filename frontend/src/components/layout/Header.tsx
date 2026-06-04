import { useState, useEffect } from 'react';
import { Bell, User, Headphones, Settings, LogOut /*, HelpCircle, Palette */ } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSidebar, ActivePage } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import { ROLE_LABELS, UserRole } from '@/types/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const MODULE_LABELS: Record<ActivePage, string> = {
  'dashboard': 'Dashboard',
  'projects': 'My Projects',
  'price-estimator': 'AI Price Estimator',
  'vastu-analyser': 'Vastu Analyser',
  'bookings': 'Bookings',
  'messages': 'Messages',
  'orders': 'Orders',
  'ai-renders': 'AI Renders',
  'designer-search': 'Designer Search',
  'settings': 'Settings',
};

export function Header() {
  const { activePage, setActivePage } = useSidebar();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const moduleLabel = MODULE_LABELS[activePage] || 'Dashboard';
  
  // Get context and role
  const context = detectContextFromUrl(window.location.href) as UserContext;
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  
  // Get user data from localStorage
  const [user, setUser] = useState<{ name: string; avatar?: string } | null>(null);
  
  useEffect(() => {
    const userData = localStorage.getItem('ik_user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUser({ name: parsed.name || 'User', avatar: parsed.avatar });
        if (parsed.role) {
          setUserRole(parsed.role);
        }
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }
    
    // Listen for storage changes to update avatar when it's changed
    const handleStorageChange = () => {
      const updatedUserData = localStorage.getItem('ik_user');
      if (updatedUserData) {
        try {
          const parsed = JSON.parse(updatedUserData);
          setUser({ name: parsed.name || 'User', avatar: parsed.avatar });
          if (parsed.role) {
            setUserRole(parsed.role);
          }
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    // Also listen for custom event for same-tab updates
    window.addEventListener('userUpdated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdated', handleStorageChange);
    };
  }, []);

  // Get display label for context
  const getContextLabel = (ctx: UserContext): string => {
    switch (ctx) {
      case 'staff':
        return 'STAFF';
      case 'company':
        return 'COMPANY';
      default:
        return 'FREELANCE';
    }
  };

  // Get display label for role
  const getRoleLabel = (role: UserRole): string => {
    return ROLE_LABELS[role] || role;
  };

  // Badge color based on context
  const getBadgeColor = (ctx: UserContext): string => {
    switch (ctx) {
      case 'staff':
        return 'bg-blue-100 text-blue-800';
      case 'company':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-cyan-100 text-cyan-800';
    }
  };
  
  const handleSettingsClick = () => {
    navigate('/dashboard/settings');
  };

  const handleSupportClick = () => {
    navigate('/dashboard/settings');
    // Set support tab active after navigation
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('setSettingsTab', { detail: 'support' }));
    }, 100);
  };
  
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
      // Still navigate to home even if logout fails
      navigate("/");
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-16 bg-card/80 backdrop-blur-lg border-b border-border sticky top-0 z-40 flex items-center justify-between px-6"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-primary uppercase tracking-wider">Module</span>
        </div>
        <h1 className="text-xl font-bold text-foreground">{moduleLabel}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl group hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <Bell className="w-5 h-5 text-muted-foreground group-hover:text-white" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="w-10 h-10 rounded-xl cursor-pointer hover:shadow-glow transition-shadow focus:outline-none overflow-hidden border-2 border-primary/20">
              {user?.avatar ? (
                <Avatar className="w-full h-full">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/70 text-primary-foreground text-sm font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                  <span className="text-primary-foreground text-sm font-semibold">{initials}</span>
                </div>
              )}
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[10rem] rounded-xl border border-border bg-card shadow-xl p-1">
            {/* <DropdownMenuItem className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground">
              <HelpCircle className="w-4 h-4" />
              <span>Help</span>
            </DropdownMenuItem> */}
            <DropdownMenuItem 
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground cursor-pointer"
              onSelect={handleSupportClick}
            >
              <Headphones className="w-4 h-4" />
              <span>Support</span>
            </DropdownMenuItem>
            <DropdownMenuItem 
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground cursor-pointer"
              onSelect={handleSettingsClick}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            {/* <DropdownMenuItem className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground hover:text-foreground">
              <Palette className="w-4 h-4" />
              <span>Theme</span>
            </DropdownMenuItem> */}
            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuItem 
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-destructive hover:text-destructive cursor-pointer"
              onSelect={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.header>
  );
}
