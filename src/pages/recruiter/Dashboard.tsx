import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MetricCard } from '@/components/shared/MetricCard';
import { Briefcase, Users, CheckCircle, TrendingUp, Clock } from 'lucide-react';

export default function RecruiterDashboard() {
  const pipelineData = [
    { stage: 'Inbound', count: 48, pct: 100 },
    { stage: 'Screened', count: 32, pct: 67 },
    { stage: 'Interview', count: 18, pct: 38 },
    { stage: 'Offer', count: 8, pct: 17 },
    { stage: 'Hired', count: 5, pct: 10 },
  ];

  return (
    <DashboardLayout title="INTELLIGENCE MATRIX" subtitle="Recruitment Analytics Dashboard">
      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard title="Live Openings" value={12} icon={Briefcase} trend={{ value: '+3 this week', positive: true }} iconColor="gradient-primary" />
        <MetricCard title="Total Applicants" value={248} icon={Users} trend={{ value: '+18%', positive: true }} />
        <MetricCard title="Qualified" value={64} icon={CheckCircle} subtitle="25.8% qualification rate" />
        <MetricCard title="Selection Ratio" value="8.2%" icon={TrendingUp} trend={{ value: '+1.2%', positive: true }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Velocity */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="font-display font-bold text-base text-foreground mb-1">Pipeline Velocity</h3>
          <p className="text-xs text-muted-foreground mb-6">Conversion funnel across hiring stages</p>
          <div className="space-y-4">
            {pipelineData.map((d) => (
              <div key={d.stage} className="flex items-center gap-4">
                <span className="text-xs font-medium text-muted-foreground w-20">{d.stage}</span>
                <div className="flex-1 h-8 bg-secondary rounded-lg overflow-hidden">
                  <div
                    className="h-full gradient-primary rounded-lg flex items-center justify-end pr-3 transition-all duration-500"
                    style={{ width: `${d.pct}%` }}
                  >
                    <span className="text-xs font-bold text-primary-foreground">{d.count}</span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground w-10 text-right">{d.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Identity Panel */}
        <div className="glass-card p-6 flex flex-col">
          <h3 className="font-display font-bold text-base text-foreground mb-1">Identity Panel</h3>
          <p className="text-xs text-muted-foreground mb-6">System Configuration</p>
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">Pending Config</p>
            <p className="text-xs text-muted-foreground mt-1">Connect your organization profile</p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">API Status</span>
              <span className="badge-success">Online</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pipeline Mode</span>
              <span className="badge-info">Automated</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Last Sync</span>
              <span className="text-foreground text-xs">2 min ago</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
