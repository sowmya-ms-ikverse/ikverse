import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building2, TicketIcon, ClipboardList, Loader2 } from 'lucide-react';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import { ROLE_LABELS, UserRole } from '@/types/auth';
import { SuperAdminAnalyticsAPI, SuperAdminUserAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

export function StaffDashboardModule() {
  const { toast } = useToast();
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const context = detectContextFromUrl(window.location.href) as UserContext;

  const [stats, setStats] = useState({
    totalUsers: '0',
    activeCompanies: '0',
    openTickets: '0',
    pendingInvites: '0',
  });
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const token = Token.get();

  useEffect(() => {
    const userData = localStorage.getItem('ik_user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        if (parsed.role) {
          setUserRole(parsed.role);
        }
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        setLoading(true);
        // 1. Fetch overview analytics stats
        const analytics = await SuperAdminAnalyticsAPI.getOverviewStats(token);
        setStats({
          totalUsers: String(analytics.total_users || 0),
          activeCompanies: String(analytics.active_companies || 0),
          openTickets: String(analytics.open_tickets || 0),
          pendingInvites: String(analytics.pending_invites || 0),
        });

        // 2. Fetch recent registrations (page 1, per_page 5)
        const userRes = await SuperAdminUserAPI.listUsers(token, { page: 1, per_page: 5 });
        setRecentUsers(userRes.users || []);
      } catch (error) {
        toast({
          title: 'Error Loading Dashboard',
          description: error instanceof Error ? error.message : 'Failed to fetch real-time operational metrics',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, toast]);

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

  const getRoleLabel = (role: UserRole): string => {
    return ROLE_LABELS[role] || role;
  };

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, desc: 'Registered active users' },
    { title: 'Active Companies', value: stats.activeCompanies, icon: Building2, desc: 'Onboarded corporate accounts' },
    { title: 'Open Tickets', value: stats.openTickets, icon: TicketIcon, desc: 'Awaiting resolution' },
    { title: 'Pending Invites', value: stats.pendingInvites, icon: ClipboardList, desc: 'Invites pending signup' },
  ];

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Operations Dashboard</h1>
        {userRole && context !== 'freelance' && (
          <span className={`inline-block px-2 py-1 rounded text-xs font-semibold uppercase tracking-wide mt-2 ${getBadgeColor(context)}`}>
            {getContextLabel(context)} - {getRoleLabel(userRole)}
          </span>
        )}
        <p className="text-muted-foreground mt-2">Real-time platform metrics and user analytics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 border border-border/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.desc}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="border border-border/50">
        <CardHeader>
          <CardTitle>Recent User Signups</CardTitle>
        </CardHeader>
        <CardContent>
          {recentUsers.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground text-sm">
              No recent registrations found
            </div>
          ) : (
            <div className="space-y-4">
              {recentUsers.map((u, index) => (
                <div key={u.auth0_id || index} className="flex items-center justify-between p-4 bg-muted/40 hover:bg-muted/60 transition-colors rounded-xl border border-border/10">
                  <div>
                    <p className="font-semibold text-foreground text-sm">{u.email}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Role: <strong className="text-foreground/80">{u.role}</strong> • Branch: {u.account_branch || 'N/A'}
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1.5">
                    <span className="text-xs text-muted-foreground">
                      {u.created_at ? formatDistanceToNow(new Date(u.created_at), { addSuffix: true }) : 'Recently'}
                    </span>
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
                      Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
