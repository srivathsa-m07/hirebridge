import { useEffect, useState } from 'react';
import { enterpriseService } from '@/services/enterprise.service';
import { getApiPayload } from '@/utils/apiPayload';
import { Loader2, History } from 'lucide-react';

type AuditItem = {
  id: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

const actionLabel: Record<string, string> = {
  'auth.login': 'Signed in',
  'application.created': 'Application submitted',
  'pipeline.score_updated': 'Round score updated',
  'pipeline.round_processed': 'Pipeline round processed',
  'pipeline.completed': 'Pipeline completed',
  'candidate.rejected': 'Candidate rejected',
  'candidate.shortlisted': 'Candidate shortlisted',
  'recruiter.note_added': 'Recruiter note added',
  'recruiter.decision_recorded': 'Decision recorded',
  'interview.scheduled': 'Interview scheduled',
  'collaboration.comment': 'Team comment',
};

export function ActivityTimeline({
  entityType,
  entityId,
  title = 'Activity',
}: {
  entityType?: string;
  entityId?: string;
  title?: string;
}) {
  const [items, setItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    enterpriseService
      .getAuditLogs({ entityType, entityId, limit: 30 })
      .then((res) => {
        const data = getApiPayload<{ items: AuditItem[] }>(res);
        setItems(data.items ?? []);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [entityType, entityId]);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <History className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      {loading ? (
        <div className="flex justify-center py-6">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">No activity recorded yet.</p>
      ) : (
        <ul className="space-y-3 max-h-64 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="text-xs border-l-2 border-primary/30 pl-3">
              <p className="font-medium text-foreground">
                {actionLabel[item.action] || item.action.replace(/\./g, ' ')}
              </p>
              <p className="text-muted-foreground mt-0.5">
                {item.userName} · {new Date(item.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
