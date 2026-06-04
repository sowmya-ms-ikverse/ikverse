import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, Building2, AlertCircle, Loader2, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SuperAdminAnalyticsAPI, Token } from '@/lib/api';
import { AnalyticsOverview } from '@/types/superadmin';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const ROLE_COLORS: Record<string, string> = {
  ADMIN: '#f59e0b',       // Amber
  DESIGNER: '#10b981',    // Emerald
  HOMEOWNER: '#8b5cf6',   // Purple
  FACTORY: '#6366f1',     // Indigo
  SUPPORT: '#3b82f6',     // Blue
  SALES: '#ec4899',       // Pink
};

export function AnalyticsModule() {
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [usersByRole, setUsersByRole] = useState<any[]>([]);
  const [companiesByTier, setCompaniesByTier] = useState<any[]>([]);
  const [recentSignups, setRecentSignups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const token = Token.get();

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!token) return;
      try {
        setLoading(true);
        const [overviewRes, rolesRes, companiesRes, signupsRes] = await Promise.all([
          SuperAdminAnalyticsAPI.getOverviewStats(token),
          SuperAdminAnalyticsAPI.getUsersByRole(token),
          SuperAdminAnalyticsAPI.getCompaniesByTier(token),
          SuperAdminAnalyticsAPI.getRecentSignups(token, { days: 30 }),
        ]);

        setAnalytics(overviewRes);
        setUsersByRole(rolesRes.roles || []);
        setCompaniesByTier(companiesRes.tiers || []);
        setRecentSignups(signupsRes.signups || []);
      } catch (error) {
        toast({
          title: 'Error Loading Analytics',
          description: error instanceof Error ? error.message : 'Failed to fetch analytics',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [token, toast]);

  const formatTierLabel = (tier: string) => {
    return tier.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  const formatRoleLabel = (role: string) => {
    return role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center gap-3 text-muted-foreground">
          <AlertCircle className="w-5 h-5" />
          <p>Unable to load analytics data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-2">Platform performance and user behavior insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow border border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              Total Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.total_users || 0}</div>
            <p className="text-xs text-green-600 mt-1">Active: {analytics.active_users || 0}</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow border border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              Total Companies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.total_companies || 0}</div>
            <p className="text-xs text-green-600 mt-1">Active: {analytics.active_companies || 0}</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow border border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.open_tickets || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Pending Resolution</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow border border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Invites</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.pending_invites || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Awaiting Acceptance</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Signups Trend Chart */}
        <Card className="lg:col-span-2 border border-border/50 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="w-5 h-5 text-primary" />
              Recent Signups Trend
            </CardTitle>
            <CardDescription>Daily new user registrations over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {recentSignups.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  No signup data available for the last 30 days
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={recentSignups} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(var(--border), 0.1)" />
                    <XAxis 
                      dataKey="date" 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={(str) => {
                        const date = new Date(str);
                        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                      }}
                      style={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false}
                      allowDecimals={false}
                      style={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        background: 'hsl(var(--background))', 
                        border: '1px solid hsl(var(--border))', 
                        borderRadius: '8px',
                        fontSize: 12
                      }}
                      labelFormatter={(str) => new Date(str).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      name="New Registrations"
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorSignups)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Users by Role Distribution */}
        <Card className="border border-border/50 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-primary" />
              Users by Role
            </CardTitle>
            <CardDescription>Breakdown of active platform user profiles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex flex-col justify-between">
              {usersByRole.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  No user role data available
                </div>
              ) : (
                <>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={usersByRole}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="count"
                          nameKey="role"
                        >
                          {usersByRole.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={ROLE_COLORS[entry.role] || '#94a3b8'} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ 
                            background: 'hsl(var(--background))', 
                            border: '1px solid hsl(var(--border))', 
                            borderRadius: '8px',
                            fontSize: 12
                          }}
                          formatter={(value, name) => [value, formatRoleLabel(String(name))]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                    {usersByRole.map((entry) => (
                      <div key={entry.role} className="flex items-center gap-1.5 px-1 py-0.5 rounded hover:bg-muted/40 transition-colors">
                        <span 
                          className="w-2.5 h-2.5 rounded-full shrink-0" 
                          style={{ backgroundColor: ROLE_COLORS[entry.role] || '#94a3b8' }} 
                        />
                        <span className="truncate text-muted-foreground">{formatRoleLabel(entry.role)}</span>
                        <span className="font-bold ml-auto text-foreground">{entry.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* SaaS Company Tiers Chart */}
        <Card className="lg:col-span-3 border border-border/50 hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="w-5 h-5 text-primary" />
              SaaS Tiers & Company Status
            </CardTitle>
            <CardDescription>Onboarded companies grouped by SaaS tier and active/inactive status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {companiesByTier.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  No company tier data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={companiesByTier} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(var(--border), 0.1)" />
                    <XAxis 
                      dataKey="tier" 
                      tickLine={false} 
                      axisLine={false}
                      tickFormatter={formatTierLabel}
                      style={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false}
                      allowDecimals={false}
                      style={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        background: 'hsl(var(--background))', 
                        border: '1px solid hsl(var(--border))', 
                        borderRadius: '8px',
                        fontSize: 12
                      }}
                      formatter={(value, name) => [value, name === 'active' ? 'Active Companies' : name === 'inactive' ? 'Inactive Companies' : 'Total']}
                      labelFormatter={formatTierLabel}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={36} 
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => <span className="text-xs text-muted-foreground capitalize">{value}</span>}
                    />
                    <Bar dataKey="active" name="active" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={60} />
                    <Bar dataKey="inactive" name="inactive" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={60} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
