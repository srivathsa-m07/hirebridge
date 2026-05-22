import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { enterpriseService } from '@/services/enterprise.service';
import { getApiPayloadArray } from '@/utils/apiPayload';
import { Calendar, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type InterviewRow = {
  id: string;
  jobTitle: string;
  interviewerName: string;
  slotStart: string;
  slotEnd: string;
  meetingLink: string;
  status: string;
};

export default function StudentInterviews() {
  const [items, setItems] = useState<InterviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enterpriseService
      .listStudentInterviews()
      .then((res) => setItems(getApiPayloadArray<InterviewRow>(res)))
      .catch(() => toast.error('Failed to load interviews'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Interviews" subtitle="Your schedule">
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-muted-foreground">
          <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
          No upcoming interviews.
        </div>
      ) : (
        <div className="glass-card divide-y divide-border">
          {items.map((i) => (
            <div key={i.id} className="px-5 py-4">
              <p className="text-sm font-semibold">{i.jobTitle}</p>
              <p className="text-xs text-muted-foreground">With {i.interviewerName || 'Interviewer'}</p>
              <p className="text-xs mt-1">{new Date(i.slotStart).toLocaleString()}</p>
              <span className="badge-info text-[10px] mt-2 inline-block capitalize">{i.status}</span>
              {i.meetingLink && (
                <a href={i.meetingLink} className="block text-xs text-primary mt-2 hover:underline" target="_blank" rel="noreferrer">
                  Join meeting
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
