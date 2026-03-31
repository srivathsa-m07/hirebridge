import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useStore } from '@/store/useStore';
import { MapPin, DollarSign, Briefcase, Clock, Search } from 'lucide-react';
import { useState } from 'react';

export default function StudentJobs() {
  const jobs = useStore((s) => s.jobs);
  const [search, setSearch] = useState('');

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.requirements.some((r) => r.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout title="JOB DISCOVERY" subtitle="Find Your Next Opportunity">
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder="Search jobs, skills, companies..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="input-dark w-full pl-10" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((job) => (
          <div key={job.id} className="glass-card p-6 hover:border-primary/30 transition-all group">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{job.title}</h3>
                <p className="text-sm text-muted-foreground">{job.company}</p>
              </div>
              <span className="badge-success">{job.status}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{job.description}</p>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {job.salary}</span>
              <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> {job.type}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.posted}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {job.requirements.map((r) => (
                <span key={r} className="badge-info text-xs">{r}</span>
              ))}
            </div>
            <button className="btn-primary w-full text-sm py-2">Apply Now</button>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
