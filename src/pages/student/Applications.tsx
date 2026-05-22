import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Application } from '@/store/useStore';
import { FileText, Clock, CheckCircle, XCircle, Eye, TrendingUp, Building2, Lightbulb } from 'lucide-react';
import { applicationService } from '@/services/application.service';
import { toast } from 'sonner';
import { getApiPayloadArray } from '@/utils/apiPayload';

const statusConfig = {
  applied:     { label: 'Applied',     badge: 'badge-info',    icon: Clock,        dot: 'bg-blue-500' },
  reviewing:   { label: 'Reviewing',   badge: 'badge-warning', icon: Eye,          dot: 'bg-amber-500' },
  shortlisted: { label: 'Shortlisted', badge: 'badge-success', icon: CheckCircle,  dot: 'bg-emerald-500' },
  rejected:    { label: 'Rejected',    badge: 'badge-default', icon: XCircle,      dot: 'bg-red-500' },
};

function SkeletonCard() {
  return (
    <div className="glass-card p-5 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl shimmer-bg flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-40 shimmer-bg rounded" />
        <div className="h-3 w-24 shimmer-bg rounded" />
      </div>
      <div className="h-6 w-20 shimmer-bg rounded-full" />
    </div>
  );
}

export default function StudentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationService.fetchApplications()
      .then((res) => setApplications(getApiPayloadArray<Application>(res)))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    total:       applications.length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    reviewing:   applications.filter((a) => a.status === 'reviewing').length,
  };

  return (
    <DashboardLayout title="My Applications" subtitle="Track your application pipeline">
      {/* Summary strip */}
      {!loading && applications.length > 0 && (
        <div className="flex items-center gap-4 mb-5 p-4 glass-card animate-fade-in">
          {[
            { label: 'Total',       value: counts.total,       color: 'text-blue-500' },
            { label: 'In Review',   value: counts.reviewing,   color: 'text-amber-500' },
            { label: 'Shortlisted', value: counts.shortlisted, color: 'text-emerald-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`text-xl font-bold ${color}`}>{value}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
              <span className="text-border mx-1">·</span>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : applications.length === 0 ? (
        <div className="glass-card p-12 text-center animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <FileText className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No applications yet</h3>
          <p className="text-sm text-muted-foreground">Browse available jobs and apply to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app, i) => {
            const config = statusConfig[app.status] ?? statusConfig.applied;
            const StatusIcon = config.icon;
            return (
              <div key={app.id} className="glass-card p-5 flex flex-col gap-3 animate-fade-in hover:border-primary/20 transition-all"
                   style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground truncate">{app.jobTitle}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs text-muted-foreground">{app.company}</p>
                    <span className="text-border">·</span>
                    <p className="text-xs text-muted-foreground">Applied {app.appliedDate}</p>
                  </div>
                </div>

                {/* ATS score */}
                {app.atsScore !== undefined && (
                  <div className="flex flex-col items-center px-3 py-1.5 rounded-lg bg-primary/8 border border-primary/15 flex-shrink-0">
                    <span className="text-xs font-bold text-primary leading-none">{app.atsScore}</span>
                    <span className="text-xs text-muted-foreground leading-none mt-0.5">ATS</span>
                  </div>
                )}

                {/* Stage badge */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                  <span className={config.badge}>
                    <StatusIcon className="w-3 h-3" />
                    {config.label}
                  </span>
                </div>
                </div>

                {(app.jobMatchInsights || app.improvementInsights) && (
                  <details className="text-xs border-t border-border pt-3 group/details">
                    <summary className="cursor-pointer list-none flex items-center gap-2 text-primary font-medium [&::-webkit-details-marker]:hidden">
                      <Lightbulb className="w-3.5 h-3.5" />
                      AI insights for this application
                      <span className="text-muted-foreground font-normal ml-1">(expand)</span>
                    </summary>
                    <div className="mt-3 space-y-3 text-muted-foreground">
                      {app.jobMatchInsights?.compatibilityPercent != null && (
                        <p>
                          <span className="text-foreground font-semibold">AI compatibility: </span>
                          {app.jobMatchInsights.compatibilityPercent}%
                        </p>
                      )}
                      {app.jobMatchInsights?.aiSummary && (
                        <p className="text-foreground/90 leading-relaxed">{app.jobMatchInsights.aiSummary}</p>
                      )}
                      {app.jobMatchInsights?.recruiterInsights && (
                        <p className="text-foreground/90 leading-relaxed text-[11px]">{app.jobMatchInsights.recruiterInsights}</p>
                      )}
                      {(app.jobMatchInsights?.matchedSkills?.length ?? 0) > 0 && (
                        <div>
                          <p className="text-foreground font-medium mb-1">Matched skills</p>
                          <div className="flex flex-wrap gap-1">
                            {(app.jobMatchInsights!.matchedSkills ?? []).map((s) => (
                              <span key={s} className="badge-success">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {(app.jobMatchInsights?.missingSkills?.length ?? 0) > 0 && (
                        <div>
                          <p className="text-foreground font-medium mb-1">Gaps vs job</p>
                          <div className="flex flex-wrap gap-1">
                            {(app.jobMatchInsights!.missingSkills ?? []).map((s) => (
                              <span key={s} className="badge-warning">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {(app.improvementInsights?.improvementSuggestions?.length ?? 0) > 0 && (
                        <div>
                          <p className="text-foreground font-medium mb-1">How to improve</p>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {(app.improvementInsights!.improvementSuggestions ?? []).map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {(app.improvementInsights?.recommendedLearningFocus?.length ?? 0) > 0 && (
                        <div>
                          <p className="text-foreground font-medium mb-1">Learning focus</p>
                          <div className="flex flex-wrap gap-1">
                            {(app.improvementInsights!.recommendedLearningFocus ?? []).map((s) => (
                              <span key={s} className="badge-info">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
