import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { enterpriseService } from '@/services/enterprise.service';
import { recruiterService } from '@/services/recruiter.service';
import { getApiPayload, getApiPayloadArray } from '@/utils/apiPayload';
import { Job } from '@/store/useStore';
import { Calendar, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type InterviewRow = {
  id: string;
  studentName: string;
  jobTitle: string;
  interviewerName: string;
  slotStart: string;
  slotEnd: string;
  meetingLink: string;
  status: string;
};

export default function RecruiterInterviews() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState('');
  const [items, setItems] = useState<InterviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recruiterService.fetchJobs().then((res) => {
      const data = getApiPayloadArray<Job>(res);
      setJobs(data);
      if (data[0]) setJobId(data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!jobId) return;
    setLoading(true);
    enterpriseService
      .listRecruiterInterviews(jobId)
      .then((res) => setItems(getApiPayloadArray<InterviewRow>(res)))
      .catch(() => toast.error('Failed to load interviews'))
      .finally(() => setLoading(false));
  }, [jobId]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await enterpriseService.updateInterviewStatus(id, status);
      toast.success('Interview updated');
      const res = await enterpriseService.listRecruiterInterviews(jobId);
      setItems(getApiPayloadArray<InterviewRow>(res));
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <DashboardLayout title="Interviews" subtitle="Scheduling">
      <div className="flex gap-3 mb-5">
        <select className="input-dark min-w-[220px]" value={jobId} onChange={(e) => setJobId(e.target.value)}>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="glass-card p-8 text-center text-sm text-muted-foreground">
          <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
          No interviews scheduled. Schedule from the pipeline candidate card.
        </div>
      ) : (
        <div className="glass-card divide-y divide-border">
          {items.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="flex-1 min-w-[200px]">
                <p className="text-sm font-semibold">{i.studentName}</p>
                <p className="text-xs text-muted-foreground">{i.jobTitle}</p>
                <p className="text-xs mt-1">
                  {new Date(i.slotStart).toLocaleString()} – {new Date(i.slotEnd).toLocaleTimeString()}
                </p>
                {i.meetingLink && (
                  <a href={i.meetingLink} className="text-xs text-primary hover:underline" target="_blank" rel="noreferrer">
                    Meeting link
                  </a>
                )}
              </div>
              <select
                className="input-dark text-xs"
                value={i.status}
                onChange={(e) => updateStatus(i.id, e.target.value)}
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no_show">No show</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
