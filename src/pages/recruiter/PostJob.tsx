import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Job } from '@/store/useStore';
import { Briefcase, MapPin, DollarSign, Clock, Plus, Trash2, ChevronDown, ChevronUp, Users, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import { recruiterService } from '@/services/recruiter.service';
import { jobService } from '@/services/job.service';
import { toast } from 'sonner';
import { getApiPayload, getApiPayloadArray } from '@/utils/apiPayload';

type Round = { title: string; description: string; maxScore: number };

const emptyForm = {
  title: '', location: '', salary: '', type: 'Full-time',
  description: '', skillsRequired: '', minCGPA: '', positions: '1', deadline: '',
};

function SkeletonJobCard() {
  return (
    <div className="glass-card p-5 space-y-3">
      <div className="flex justify-between"><div className="h-4 w-40 shimmer-bg rounded" /><div className="h-5 w-14 shimmer-bg rounded-full" /></div>
      <div className="flex gap-3"><div className="h-3 w-20 shimmer-bg rounded" /><div className="h-3 w-20 shimmer-bg rounded" /></div>
      <div className="flex gap-1.5">{[...Array(3)].map((_,i)=><div key={i} className="h-5 w-14 shimmer-bg rounded-full"/>)}</div>
    </div>
  );
}

export default function PostJob() {
  const [jobs, setJobs]         = useState<Job[]>([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(emptyForm);
  const [rounds, setRounds]     = useState<Round[]>([{ title: 'Aptitude', description: '', maxScore: 100 }]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    recruiterService.fetchJobs()
      .then((res) => setJobs(getApiPayloadArray<Job>(res)))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoading(false));
  }, []);

  const addRound    = () => setRounds((r) => [...r, { title: '', description: '', maxScore: 100 }]);
  const removeRound = (i: number) => setRounds((r) => r.filter((_, idx) => idx !== i));
  const updateRound = (i: number, field: keyof Round, value: string | number) =>
    setRounds((r) => r.map((round, idx) => idx === i ? { ...round, [field]: value } : round));
  const moveRound   = (i: number, dir: -1 | 1) => {
    const next = [...rounds];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setRounds(next);
  };

  const handlePublish = async () => {
    if (!form.title.trim()) { toast.error('Job title is required'); return; }
    if (rounds.some((r) => !r.title.trim())) { toast.error('All rounds must have a title'); return; }
    setSubmitting(true);
    try {
      const res = await jobService.createJob({
        title: form.title, description: form.description, location: form.location,
        salary: form.salary, type: form.type,
        skillsRequired: form.skillsRequired.split(',').map((s) => s.trim()).filter(Boolean),
        minCGPA: parseFloat(form.minCGPA) || 0,
        positions: parseInt(form.positions) || 1,
        deadline: form.deadline, rounds,
      });
      const job = getApiPayload<Job>(res);
      setJobs((prev) => [job, ...prev]);
      setShowForm(false);
      setForm(emptyForm);
      setRounds([{ title: 'Aptitude', description: '', maxScore: 100 }]);
      toast.success('Job posted successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setSubmitting(false);
    }
  };

  const f = (key: keyof typeof emptyForm) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <DashboardLayout title="Job Postings" subtitle="Create and manage open positions">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {jobs.length} active position{jobs.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4" />
          {showForm ? 'Cancel' : 'Post New Job'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-card mb-6 overflow-hidden animate-fade-in">
          {/* Form header */}
          <div className="px-6 py-4 border-b border-border" style={{ background: 'linear-gradient(135deg, hsl(var(--primary)/0.05), hsl(var(--accent)/0.05))' }}>
            <h3 className="text-sm font-semibold text-foreground">New Job Position</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Fill in the details to post a new opening</p>
          </div>

          <div className="p-6 space-y-6">
            {/* Section: Basic Info */}
            <div>
              <p className="section-label mb-3">Basic Information</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-foreground mb-1.5">Job Title <span className="text-destructive">*</span></label>
                  <input placeholder="e.g. Software Engineer" className="input-dark" {...f('title')} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Location</label>
                  <input placeholder="e.g. Bangalore, Remote" className="input-dark" {...f('location')} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Employment Type</label>
                  <select className="input-dark" {...f('type')}>
                    <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Salary Range</label>
                  <input placeholder="e.g. ₹8–12 LPA" className="input-dark" {...f('salary')} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Application Deadline</label>
                  <input type="date" className="input-dark" {...f('deadline')} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Min CGPA</label>
                  <input type="number" step="0.1" min="0" max="10" placeholder="e.g. 7.5" className="input-dark" {...f('minCGPA')} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1.5">Open Positions</label>
                  <input type="number" min="1" placeholder="e.g. 3" className="input-dark" {...f('positions')} />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-foreground mb-1.5">Skills Required</label>
                  <input placeholder="e.g. Python, React, SQL (comma-separated)" className="input-dark" {...f('skillsRequired')} />
                  <p className="text-xs text-muted-foreground mt-1">Separate skills with commas. Used for ATS matching.</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-foreground mb-1.5">Job Description</label>
                  <textarea rows={3} placeholder="Describe the role, responsibilities, and requirements..." className="input-dark resize-none" {...f('description')} />
                </div>
              </div>
            </div>

            {/* Section: Hiring Rounds */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="section-label">Hiring Rounds</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Define evaluation stages for this position</p>
                </div>
                <button onClick={addRound} className="btn-secondary text-xs">
                  <Plus className="w-3.5 h-3.5" /> Add Round
                </button>
              </div>

              <div className="space-y-2">
                {rounds.map((round, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl border border-border/60 hover:border-border transition-colors">
                    <div className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-primary">{i + 1}</span>
                    </div>
                    <input
                      placeholder="Round name (e.g. Technical Interview)"
                      className="input-dark flex-1 py-1.5 text-sm"
                      value={round.title}
                      onChange={(e) => updateRound(i, 'title', e.target.value)}
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-muted-foreground">Max:</span>
                      <input
                        type="number" min="1" max="1000"
                        className="input-dark w-20 py-1.5 text-sm text-center"
                        value={round.maxScore}
                        onChange={(e) => updateRound(i, 'maxScore', parseInt(e.target.value) || 100)}
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => i > 0 && moveRound(i, -1)} disabled={i === 0}
                        className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors">
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => i < rounds.length - 1 && moveRound(i, 1)} disabled={i === rounds.length - 1}
                        className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors">
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button onClick={() => removeRound(i)} disabled={rounds.length === 1}
                      className="p-1.5 text-muted-foreground hover:text-destructive disabled:opacity-25 transition-colors rounded-lg hover:bg-destructive/10">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Pipeline preview */}
              <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                <span className="badge-neutral">Applied</span>
                {rounds.map((r, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                    <span className={r.title ? 'badge-info' : 'badge-neutral opacity-50'}>{r.title || `Round ${i+1}`}</span>
                  </span>
                ))}
                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                <span className="badge-success">Selected</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2 border-t border-border">
              <button onClick={handlePublish} disabled={submitting} className="btn-primary">
                {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</> : 'Publish Position'}
              </button>
              <button onClick={() => { setShowForm(false); setForm(emptyForm); }} className="btn-secondary">
                Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Jobs list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonJobCard key={i} />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-card p-12 text-center animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">No positions posted yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Create your first job posting to start receiving applications.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary mx-auto">
            <Plus className="w-4 h-4" /> Post First Job
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job, i) => (
            <div key={job.id} className="glass-card p-5 hover:border-primary/25 transition-all animate-fade-in group"
                 style={{ animationDelay: `${i * 50}ms` }}>
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/15 transition-colors">
                    <Briefcase className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{job.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{job.company}</p>
                  </div>
                </div>
                <span className={job.status === 'active' ? 'badge-success' : 'badge-neutral'}>{job.status}</span>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-3">
                {job.location  && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>}
                {job.salary    && <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{job.salary}</span>}
                {job.type      && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{job.type}</span>}
                {job.posted    && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.posted}</span>}
                {job.positions && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.positions} positions</span>}
                {job.deadline  && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Due {job.deadline}</span>}
              </div>

              {/* Skills */}
              {(job.requirements ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(job.requirements ?? []).slice(0, 4).map((r) => <span key={r} className="badge-info">{r}</span>)}
                  {(job.requirements ?? []).length > 4 && <span className="badge-neutral">+{(job.requirements ?? []).length - 4}</span>}
                </div>
              )}

              {/* Rounds pipeline */}
              {job.rounds?.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap mt-2 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground mr-1">Pipeline:</span>
                  {job.rounds.map((r, idx) => (
                    <span key={idx} className="flex items-center gap-1">
                      {idx > 0 && <ArrowRight className="w-2.5 h-2.5 text-muted-foreground" />}
                      <span className="badge-purple text-xs">{r.title}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
