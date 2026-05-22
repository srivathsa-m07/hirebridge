import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Job } from '@/store/useStore';
import { MapPin, DollarSign, Briefcase, Clock, Search, Loader2, CheckCircle2, Building2, Users } from 'lucide-react';
import { jobService } from '@/services/job.service';
import { applicationService } from '@/services/application.service';
import { toast } from 'sonner';
import { getApiPayloadArray } from '@/utils/apiPayload';

function SkeletonJobCard() {
  return (
    <div className="glass-card p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-4 w-36 shimmer-bg rounded" />
          <div className="h-3 w-24 shimmer-bg rounded" />
        </div>
        <div className="h-5 w-14 shimmer-bg rounded-full" />
      </div>
      <div className="h-3 w-full shimmer-bg rounded" />
      <div className="flex gap-2">
        {[...Array(3)].map((_, i) => <div key={i} className="h-5 w-16 shimmer-bg rounded-full" />)}
      </div>
      <div className="h-9 shimmer-bg rounded-lg" />
    </div>
  );
}

export default function StudentJobs() {
  const [jobs, setJobs]         = useState<Job[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [applying, setApplying] = useState<string | null>(null);
  const [applied, setApplied]   = useState<Set<string>>(new Set());

  const handleApply = async (jobId: string) => {
    setApplying(jobId);
    try {
      await applicationService.applyToJob({ jobId });
      setApplied((prev) => new Set(prev).add(jobId));
      toast.success('Application submitted successfully!');
      setTimeout(() => setJobs((prev) => prev.filter((j) => j.id !== jobId)), 1400);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Failed to apply';
      if (msg === 'Already applied to this job') {
        setApplied((prev) => new Set(prev).add(jobId));
        setTimeout(() => setJobs((prev) => prev.filter((j) => j.id !== jobId)), 1400);
      }
      toast.error(msg);
    } finally {
      setApplying(null);
    }
  };

  useEffect(() => {
    jobService.fetchJobs()
      .then((res) => setJobs(getApiPayloadArray<Job>(res)))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.company.toLowerCase().includes(search.toLowerCase()) ||
    (j.requirements ?? []).some((r) => r.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout title="Find Jobs" subtitle="Showing eligible positions for your profile">
      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by title, company, or skill..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-dark pl-10 w-full"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonJobCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No eligible jobs found</h3>
          <p className="text-sm text-muted-foreground">Upload your resume to improve your eligibility score.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((job, i) => (
            <div key={job.id}
                 className="glass-card p-5 flex flex-col gap-4 hover:border-primary/25 transition-all animate-fade-in group"
                 style={{ animationDelay: `${i * 60}ms` }}>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/15 transition-colors">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">{job.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                  </div>
                </div>
                <span className="badge-success flex-shrink-0">Active</span>
              </div>

              {/* Description */}
              {job.description && (
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{job.description}</p>
              )}

              {/* Meta */}
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>}
                {job.salary   && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{job.salary}</span>}
                {job.type     && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.type}</span>}
                {job.posted   && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.posted}</span>}
                {job.positions && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.positions} positions</span>}
              </div>

              {/* Skills */}
              {(job.requirements ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(job.requirements ?? []).slice(0, 5).map((r) => (
                    <span key={r} className="badge-info">{r}</span>
                  ))}
                  {(job.requirements ?? []).length > 5 && (
                    <span className="badge-neutral">+{(job.requirements ?? []).length - 5}</span>
                  )}
                </div>
              )}

              {/* Min CGPA */}
              {job.minCGPA > 0 && (
                <p className="text-xs text-muted-foreground">Min CGPA: <span className="font-semibold text-foreground">{job.minCGPA}</span></p>
              )}

              {/* Apply button */}
              <button
                onClick={() => handleApply(job.id)}
                disabled={applying === job.id || applied.has(job.id)}
                className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2
                  ${applied.has(job.id)
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 cursor-default'
                    : 'btn-primary'
                  }`}
              >
                {applying === job.id && <Loader2 className="w-4 h-4 animate-spin" />}
                {applied.has(job.id) && <CheckCircle2 className="w-4 h-4" />}
                {applied.has(job.id) ? 'Applied' : applying === job.id ? 'Applying...' : 'Apply Now'}
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
