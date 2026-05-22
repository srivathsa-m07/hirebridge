import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { MetricCard } from '@/components/shared/MetricCard';
import { OnboardingBanner } from '@/components/shared/OnboardingBanner';
import { QuickActions } from '@/components/shared/QuickActions';
import { RecentActivityFeed } from '@/components/shared/RecentActivityFeed';
import { ErrorState } from '@/components/shared/ErrorState';
import { useStore } from '@/store/useStore';
import { Briefcase, Users, CheckCircle, TrendingUp, Activity, GitBranch, Calendar, Plus } from 'lucide-react';
import { recruiterService } from '@/services/recruiter.service';
import { getApiPayload } from '@/utils/apiPayload';
import { getApiErrorMessage } from '@/utils/apiError';

const STAGE_COLORS: Record<string, string> = {
  Applied: 'hsl(var(--primary))',
  Selected: '#10b981',
  Rejected: '#ef4444',
};
const stageColor = (stage: string) => STAGE_COLORS[stage] ?? 'hsl(var(--accent))';

export default function RecruiterDashboard() {
  const user = useStore((s) => s.user);
  const [stats, setStats] = useState<{ openings: number; applicants: number; qualified: number; selectionRatio: string } | null>(null);
  const [pipelineData, setPipelineData] = useState<{ stage: string; count: number; pct: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    recruiterService
      .fetchStats()
      .then((res) => {
        const data = getApiPayload<{
          metrics: { openings: number; applicants: number; qualified: number; selectionRatio: string };
          pipeline: { stage: string; count: number; pct: number }[];
        }>(res);
        setStats(data.metrics ?? { openings: 0, applicants: 0, qualified: 0, selectionRatio: '0%' });
        setPipelineData(Array.isArray(data.pipeline) ? data.pipeline : []);
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout title="Dashboard" subtitle={user?.name}>
      <OnboardingBanner
        id="recruiter_v1"
        title="Welcome to HireBridge recruiting"
        steps={[
          'Post a job with skills and interview rounds.',
          'Review applicants in Pipeline — ATS scores rank candidates automatically.',
          'Score rounds, advance stages, and schedule interviews from candidate cards.',
        ]}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <MetricCard title="Open Positions" value={loading ? '—' : (stats?.openings ?? 0)} icon={Briefcase} iconColor="gradient-primary" loading={loading} />
        <MetricCard title="Total Applicants" value={loading ? '—' : (stats?.applicants ?? 0)} icon={Users} loading={loading} />
        <MetricCard title="Qualified" value={loading ? '—' : (stats?.qualified ?? 0)} icon={CheckCircle} subtitle="Past initial screen" loading={loading} />
        <MetricCard title="Selection Rate" value={loading ? '—' : (stats?.selectionRatio ?? '0%')} icon={TrendingUp} iconColor="gradient-primary" loading={loading} />
      </div>

      <div className="mb-5">
        <QuickActions
          title="Quick actions"
          actions={[
            { label: 'Review pipeline', description: 'Score rounds and advance candidates', icon: GitBranch, to: '/recruiter/pipeline' },
            { label: 'Post a job', description: 'Create a new opening with rounds', icon: Plus, to: '/recruiter/post-job' },
            { label: 'Interviews', description: 'View and update interview schedule', icon: Calendar, to: '/recruiter/interviews' },
            { label: 'Manage jobs', description: 'View and edit job postings', icon: Briefcase, to: '/recruiter/post-job' },
          ]}
        />
      </div>

      {error && !loading ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Pipeline funnel</h3>
                  <p className="text-xs text-muted-foreground">Distribution across hiring stages</p>
                </div>
              </div>
              <Link to="/recruiter/pipeline" className="text-xs text-primary font-medium hover:underline">
                Open pipeline →
              </Link>
            </div>
            <div className="px-5 py-5">
              {loading ? (
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="h-3 w-20 shimmer-bg rounded flex-shrink-0" />
                      <div className="flex-1 h-6 shimmer-bg rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : pipelineData.length === 0 ? (
                <div className="py-10 text-center">
                  <Briefcase className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-sm font-medium text-foreground mb-1">No pipeline data yet</p>
                  <p className="text-xs text-muted-foreground mb-4">Post a job to start receiving applications.</p>
                  <Link to="/recruiter/post-job" className="btn-primary text-xs inline-flex">Post your first job</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {pipelineData.map((d, i) => (
                    <div key={d.stage} className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
                      <div className="flex items-center gap-2 w-24 flex-shrink-0">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: stageColor(d.stage) }} />
                        <span className="text-xs font-medium text-foreground truncate">{d.stage}</span>
                      </div>
                      <div className="flex-1 h-6 bg-secondary rounded-lg overflow-hidden">
                        <div
                          className="h-full rounded-lg flex items-center justify-end pr-2.5 transition-all duration-700"
                          style={{
                            width: `${Math.max(d.pct || 0, d.count > 0 ? 6 : 0)}%`,
                            background: stageColor(d.stage),
                            opacity: 0.85,
                          }}
                        >
                          {d.count > 0 && <span className="text-xs font-bold text-white leading-none">{d.count}</span>}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground w-9 text-right">{d.pct || 0}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <RecentActivityFeed limit={8} />
            {!loading && stats && (
              <div className="glass-card overflow-hidden animate-fade-in">
                <div className="px-5 py-3 border-b border-border">
                  <h3 className="text-sm font-semibold text-foreground">At a glance</h3>
                </div>
                <div className="divide-y divide-border">
                  {[
                    { label: 'Conversion rate', value: stats.selectionRatio },
                    { label: 'Active openings', value: stats.openings },
                    { label: 'In pipeline', value: stats.applicants },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between px-5 py-2.5">
                      <span className="text-xs text-muted-foreground">{label}</span>
                      <span className="text-xs font-bold text-foreground">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
