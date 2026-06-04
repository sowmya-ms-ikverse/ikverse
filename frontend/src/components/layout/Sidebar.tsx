import { useState, createContext, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  FolderOpen, 
  Calculator, 
  CalendarDays, 
  Palette, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Compass,
  MessageSquare,
  Receipt,
  Sparkles,
  Wand2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ikverseLogo from '@/assets/ikverse-logo.png';
import favicon from '@/assets/favicon.ico';
import { Token, AuthAPI } from '@/lib/api';
import { transformUser } from '@/lib/apiTransformers';
import { UserProfile } from '@/types/dashboard';

export type ActivePage = 'dashboard' | 'projects' | 'price-estimator' | 'vastu-analyser' | 'bookings' | 'messages' | 'orders' | 'ai-renders' | 'designer-search' | 'settings';

interface NavItem {
  icon: React.ElementType;
  label: string;
  page: ActivePage;
  roles?: ('homeowner' | 'designer' | 'factory')[];
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', page: 'dashboard' },
  { icon: FolderOpen, label: 'My Projects', page: 'projects' },
  { icon: Calculator, label: 'AI Price Estimator', page: 'price-estimator', roles: ['homeowner', 'designer'] },
  { icon: Compass, label: 'Vastu Analyser', page: 'vastu-analyser', roles: ['homeowner', 'designer'] },
  { icon: CalendarDays, label: 'Bookings', page: 'bookings', roles: ['homeowner', 'designer'] },
  { icon: MessageSquare, label: 'Messages', page: 'messages' },
  { icon: Receipt, label: 'Orders', page: 'orders' },
  { icon: Sparkles, label: 'AI Renders', page: 'ai-renders', roles: ['homeowner', 'designer'] },
  { icon: Palette, label: 'Designer Search', page: 'designer-search', roles: ['homeowner'] },
  { icon: Settings, label: 'Settings', page: 'settings' },
];

// Get filtered nav items based on user role
const getNavItems = (userRole?: string): NavItem[] => {
  return navItems.filter(item => {
    if (!item.roles) return true; // Show to all roles if not specified
    return item.roles.includes(userRole as any);
  });
};

// Context for sidebar state
interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
}

const SidebarContext = createContext<SidebarContextType>({
  collapsed: false,
  setCollapsed: () => {},
  activePage: 'dashboard',
  setActivePage: () => {},
});

export const useSidebar = () => useContext(SidebarContext);

interface SidebarProviderProps {
  children: React.ReactNode;
}

export function SidebarProvider({ children }: SidebarProviderProps) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  
  // Derive activePage from URL
  const getActivePageFromPath = (pathname: string): ActivePage => {
    // Remove /dashboard prefix and get the remaining path
    const path = pathname.replace(/^\/dashboard\/?/, '') || '';
    const pageMap: Record<string, ActivePage> = {
      '': 'dashboard',
      'projects': 'projects',
      'price-estimator': 'price-estimator',
      'vastu-analyser': 'vastu-analyser',
      'bookings': 'bookings',
      'messages': 'messages',
      'orders': 'orders',
      'ai-renders': 'ai-renders',
      'idesign': 'idesign',
      'designer-search': 'designer-search',
      'settings': 'settings',
    };
    return pageMap[path] || 'dashboard';
  };
  
  const activePage = getActivePageFromPath(location.pathname);
  const setActivePage = (page: ActivePage) => {
    // Navigation is handled by Link components, this is just for context
  };

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, activePage, setActivePage }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function Sidebar() {
  const { collapsed, setCollapsed, activePage } = useSidebar();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = Token.get();
      if (!token) return;

      try {
        const userRes = await AuthAPI.me(token);
        if (userRes?.success && userRes?.user) {
          setUser(transformUser(userRes.user));
        } else if (userRes?.user) {
          setUser(transformUser(userRes.user));
        }
      } catch (err) {
        console.error('Error fetching user in Sidebar:', err);
      }
    };

    fetchUser();
  }, []);

  const navItems = getNavItems(user?.role);

  const handleNavClick = (page: ActivePage) => {
    if (page === 'dashboard') {
      navigate('/dashboard');
    } else {
      navigate(`/dashboard/${page}`);
    }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen bg-sidebar z-50 flex flex-col border-r border-sidebar-border"
    >
      {/* Logo Section */}
      <div
        className={cn(
          collapsed
            ? "h-16 px-4 flex items-center justify-between border-b border-sidebar-border"
            : "h-16 px-1 pt-0.75 flex items-center justify-start border-b border-sidebar-border"
        )}
      >
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div 
              key="full-logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1 overflow-hidden"
            >
              <img src={ikverseLogo} alt="ikVerse" className="h-30 w-44 mt-2" />
            </motion.div>
          ) : (
            <motion.div
              key="mini-logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex justify-center"
            >
              <img src={favicon} alt="ikVerse" className="w-10 h-10 rounded-xl" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item, index) => {
          const isActive = activePage === item.page;
          return (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => handleNavClick(item.page)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200",
                "hover:bg-sidebar-accent",
                collapsed && "justify-center",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-glow" 
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <AnimatePresence mode="wait">
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="font-medium text-sm whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Collapse Button */}
      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors",
            collapsed ? "justify-center" : "justify-center"
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
