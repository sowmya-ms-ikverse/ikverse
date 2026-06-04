import { Link, useLocation } from 'react-router-dom';
import { useSidebar } from './Sidebar';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  DollarSign,
  BarChart3,
  MessageSquare,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CompanySidebar() {
  const { collapsed, toggleSidebar } = useSidebar();
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/company/dashboard' },
    { icon: Briefcase, label: 'Projects', path: '/company/dashboard/projects' },
    { icon: Users, label: 'Team', path: '/company/dashboard/team' },
    { icon: FileText, label: 'Documents', path: '/company/dashboard/documents' },
    { icon: DollarSign, label: 'Billing', path: '/company/dashboard/billing' },
    { icon: BarChart3, label: 'Reports', path: '/company/dashboard/reports' },
    { icon: MessageSquare, label: 'Messages', path: '/company/dashboard/messages' },
    { icon: Settings, label: 'Settings', path: '/company/dashboard/settings' },
  ];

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
          <div className="text-2xl font-bold text-purple-500">
            {collapsed ? 'CP' : 'Company Portal'}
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
                      ? 'bg-purple-600 text-white'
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
          {!collapsed && <p>Partner Portal</p>}
        </div>
      </aside>
    </>
  );
}
