import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { StatsCard } from '@/components/molecules/StatsCard';
import { DashboardCharts } from '@/components/organisms/DashboardCharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atoms/Card';
import { Users, Clock, CheckCircle, XCircle, Building, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { CompanyDashboard } from '@/types';


export function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<CompanyDashboard | null>(null);
  const [, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const statsRes = await api.get('/dashboard/company');
      setStats(statsRes.data.data);
    } catch (_error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const totalLeaves = (stats?.pending_leaves || 0) + (stats?.approved_this_month || 0) + (stats?.rejected_this_month || 0);
  const approvalRate = stats?.approved_this_month !== undefined && stats?.rejected_this_month !== undefined
    ? Math.round((stats.approved_this_month / (stats.approved_this_month + stats.rejected_this_month + 0.01)) * 100)
    : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-primary">Dashboard</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm text-muted-foreground">Admin</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">
          Admin Dashboard, <span className="text-gradient">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Monitor organization-wide leave management and analytics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <StatsCard
          title="Total Employees"
          value={stats?.total_employees || 0}
          icon={<Users className="h-7 w-7" />}
          gradient="info"
        />
        <StatsCard
          title="Pending Requests"
          value={stats?.pending_leaves || 0}
          icon={<Clock className="h-7 w-7" />}
          gradient="warning"
        />
        <StatsCard
          title="Approved"
          value={stats?.approved_this_month || 0}
          icon={<CheckCircle className="h-7 w-7" />}
          gradient="success"
        />
        <StatsCard
          title="Rejected"
          value={stats?.rejected_this_month || 0}
          icon={<XCircle className="h-7 w-7" />}
          gradient="primary"
        />
        <StatsCard
          title="Total Leaves"
          value={totalLeaves}
          icon={<Building className="h-7 w-7" />}
          gradient="primary"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/50">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <button
              onClick={() => navigate('/employees')}
              className="w-full group flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-accent hover:border-primary/30 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg">
                  <Users className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Manage Employees</p>
                  <p className="text-sm text-muted-foreground">Add, edit, or remove employees</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </button>
            <button
              onClick={() => navigate('/pending-requests')}
              className="w-full group flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-accent hover:border-primary/30 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Review Pending Requests</p>
                  <p className="text-sm text-muted-foreground">
                    {stats?.pending_leaves || 0} requests pending
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </button>
            <button
              onClick={() => navigate('/all-leaves')}
              className="w-full group flex items-center justify-between p-4 rounded-xl border border-border/50 hover:bg-accent hover:border-primary/30 transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg">
                  <CheckCircle className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">View All Leaves</p>
                  <p className="text-sm text-muted-foreground">View all leave requests</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </button>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/50">
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" />
              System Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/50">
                <span className="text-muted-foreground">Active Employees</span>
                <span className="font-bold text-lg text-foreground">{stats?.total_employees || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/50">
                <span className="text-muted-foreground">Pending Leaves</span>
                <span className="font-bold text-lg text-amber-500">{stats?.pending_leaves || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-muted/50">
                <span className="text-muted-foreground">Approval Rate</span>
                <span className="font-bold text-lg text-emerald-500">{approvalRate}%</span>
              </div>
            </div>
            <div className="pt-4 border-t border-border/50">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">This Month's Performance</span>
                <span className="font-medium text-emerald-500">{approvalRate}% positive</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {stats && <DashboardCharts stats={stats} />}
    </div>
  );
}
