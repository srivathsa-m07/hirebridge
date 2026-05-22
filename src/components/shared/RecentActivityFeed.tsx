import { useEffect, useState } from 'react';
import { History, Loader2 } from 'lucide-react';
import { enterpriseService } from '@/services/enterprise.service';
import { getApiPayload } from '@/utils/apiPayload';
import { EmptyState } from './EmptyState';

type AuditItem = {
  id: string;
  userName: string;
  action: string;
  createdAt: string;
};

const labels: Record<string, string> = {
  'auth.login': 'Signed in',
  'application.created': 'New application',
  'pipeline.score_updated': 'Score updated',
  'pipeline.round_processed': 'Round processed',
  'recruiter.note_added': 'Note added',
  'interview.scheduled': 'Interview scheduled',
};

export function RecentActivityFeed({ limit = 8 }: { limit?: number }) {
  const [items, setItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enterpriseService
      .getAuditLogs({ limit })
      .then((res) => {
        const data = getApiPayload<{ items: AuditItem[] }>(res);
        setItems(data.items ?? []);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [limit]);

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center gap-2">
        <History className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Recent activity</h3>
      </div>
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={History}
          title="No activity yet"
          description="Pipeline actions and applications will appear here."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-border max-h-64 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="px-5 py-2.5 hover:bg-secondary/30 transition-colors">
              <p className="text-xs font-medium text-foreground">
                {labels[item.action] || item.action.replace(/\./g, ' ')}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {item.userName} · {new Date(item.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
