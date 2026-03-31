import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useStore } from '@/store/useStore';
import { FileText, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';

const statusConfig = {
  applied: { label: 'Applied', className: 'badge-info', icon: Clock },
  reviewing: { label: 'Reviewing', className: 'badge-warning', icon: Eye },
  shortlisted: { label: 'Shortlisted', className: 'badge-success', icon: CheckCircle },
  rejected: { label: 'Rejected', className: 'badge-default', icon: XCircle },
};

export default function StudentApplications() {
  const applications = useStore((s) => s.applications);

  return (
    <DashboardLayout title="MY APPLICATIONS" subtitle="Track Your Application Status">
      <div className="space-y-4">
        {applications.map((app) => {
          const config = statusConfig[app.status];
          const StatusIcon = config.icon;
          return (
            <div key={app.id} className="glass-card p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{app.jobTitle}</h3>
                  <p className="text-sm text-muted-foreground">{app.company}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Applied: {app.appliedDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={config.className}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {config.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
