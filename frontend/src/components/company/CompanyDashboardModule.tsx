import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, Users, FileText, DollarSign, TrendingUp } from 'lucide-react';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import { ROLE_LABELS, UserRole } from '@/types/auth';

export function CompanyDashboardModule() {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const context = detectContextFromUrl(window.location.href) as UserContext;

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

  const stats = [
    { title: 'Active Projects', value: '12', icon: Briefcase, trend: '+2' },
    { title: 'Team Members', value: '24', icon: Users, trend: '+1' },
    { title: 'Documents', value: '156', icon: FileText, trend: '+12' },
    { title: 'Total Budget', value: '$342,500', icon: DollarSign, trend: '+8%' },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Company Portal</h1>
        {userRole && context !== 'freelance' && (
          <span className={`inline-block px-2 py-1 rounded text-xs font-semibold uppercase tracking-wide mt-2 ${getBadgeColor(context)}`}>
            {getContextLabel(context)} - {getRoleLabel(userRole)}
          </span>
        )}
        <p className="text-muted-foreground mt-2">Manage your projects, team, and deliverables</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.trend} this month</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Ongoing Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Ongoing Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex-1">
                <p className="font-medium">Mumbai Corporate Office Redesign</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">75% Complete</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex-1">
                <p className="font-medium">Retail Store Interior Fit-out</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">45% Complete</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
