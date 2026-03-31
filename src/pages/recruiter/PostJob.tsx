import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useStore } from '@/store/useStore';
import { Briefcase, MapPin, DollarSign, Clock, Plus } from 'lucide-react';

export default function PostJob() {
  const jobs = useStore((s) => s.jobs);
  const [showForm, setShowForm] = useState(false);

  return (
    <DashboardLayout title="JOB DEPLOYMENT" subtitle="Create and Manage Positions">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-bold text-lg text-foreground">Active Positions</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Deploy Position
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 mb-6">
          <h3 className="font-display font-bold text-base text-foreground mb-4">New Position</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Job Title" className="input-dark" />
            <input placeholder="Location" className="input-dark" />
            <input placeholder="Salary Range" className="input-dark" />
            <select className="input-dark">
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
            </select>
            <textarea placeholder="Job Description" className="input-dark md:col-span-2 min-h-[100px] resize-none" />
            <input placeholder="Requirements (comma-separated)" className="input-dark md:col-span-2" />
          </div>
          <div className="flex gap-3 mt-4">
            <button className="btn-primary text-sm">Publish</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((job) => (
          <div key={job.id} className="glass-card p-6 hover:border-primary/30 transition-all">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-foreground">{job.title}</h3>
                <p className="text-sm text-muted-foreground">{job.company}</p>
              </div>
              <span className="badge-success">{job.status}</span>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {job.salary}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {job.type}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.posted}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {job.requirements.map((r) => (
                <span key={r} className="badge-info text-xs">{r}</span>
              ))}
            </div>
            <div className="text-xs text-muted-foreground">
              {job.applicants} applicants
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
