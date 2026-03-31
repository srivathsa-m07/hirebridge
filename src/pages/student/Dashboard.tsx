import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MetricCard } from '@/components/shared/MetricCard';
import { useStore } from '@/store/useStore';
import { GraduationCap, FileText, Code, FolderGit2, User, Mail, Calendar, Briefcase, TrendingUp, ExternalLink } from 'lucide-react';

export default function StudentDashboard() {
  const user = useStore((s) => s.user);

  const skills = ['React', 'TypeScript', 'Node.js', 'Python', 'MongoDB', 'Docker', 'AWS', 'GraphQL'];
  const projects = [
    { name: 'E-Commerce Platform', desc: 'Full-stack marketplace with payment integration', tech: ['React', 'Node.js', 'Stripe'], stars: 42 },
    { name: 'Chat Application', desc: 'Real-time messaging with WebSockets', tech: ['Socket.io', 'Express', 'Redis'], stars: 28 },
    { name: 'ML Pipeline Tool', desc: 'Automated machine learning workflow orchestrator', tech: ['Python', 'TensorFlow', 'Docker'], stars: 63 },
  ];

  const trends = [
    { role: 'Frontend Engineer', growth: '+24%', demand: 'High' },
    { role: 'ML Engineer', growth: '+31%', demand: 'Very High' },
    { role: 'DevOps Engineer', growth: '+18%', demand: 'High' },
    { role: 'Backend Developer', growth: '+15%', demand: 'Medium' },
  ];

  return (
    <DashboardLayout title={`Welcome, ${user?.name || 'Student'}`} subtitle="ATS Optimized Career Profile">
      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard title="CGPA" value="9.2" icon={GraduationCap} subtitle="Top 5% percentile" iconColor="gradient-primary" />
        <MetricCard title="Applications" value={3} icon={FileText} trend={{ value: '1 shortlisted', positive: true }} />
        <MetricCard title="Skills" value={8} icon={Code} subtitle="Verified competencies" />
        <MetricCard title="Repository" value={12} icon={FolderGit2} subtitle="Public projects" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Neural Identifiers */}
          <div className="glass-card p-6">
            <h3 className="font-display font-bold text-base text-foreground mb-4">Neural Identifiers</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Full Name</p>
                  <p className="text-sm font-medium text-foreground">{user?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium text-foreground">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Education</p>
                  <p className="text-sm font-medium text-foreground">B.Tech CS - IIT Delhi</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Experience</p>
                  <p className="text-sm font-medium text-foreground">2 Years</p>
                </div>
              </div>
            </div>
          </div>

          {/* Skill Matrix */}
          <div className="glass-card p-6">
            <h3 className="font-display font-bold text-base text-foreground mb-4">Skill Matrix Output</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="badge-info px-3 py-1.5 text-sm">{skill}</span>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div className="glass-card p-6">
            <h3 className="font-display font-bold text-base text-foreground mb-4">Project Repositories</h3>
            <div className="space-y-3">
              {projects.map((p) => (
                <div key={p.name} className="bg-secondary/50 rounded-xl p-4 flex items-start justify-between group hover:bg-secondary/80 transition-colors">
                  <div>
                    <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                      {p.name}
                      <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {p.tech.map((t) => (
                        <span key={t} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{t}</span>
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">⭐ {p.stars}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Industry Pulse */}
        <div className="glass-card p-6 h-fit">
          <h3 className="font-display font-bold text-base text-foreground mb-1">Industry Pulse</h3>
          <p className="text-xs text-muted-foreground mb-4">Market demand analysis</p>
          <div className="space-y-3">
            {trends.map((t) => (
              <div key={t.role} className="bg-secondary/50 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-foreground">{t.role}</span>
                  <TrendingUp className="w-3.5 h-3.5 text-success" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-success font-medium">{t.growth}</span>
                  <span className={`text-xs font-medium ${t.demand === 'Very High' ? 'text-success' : t.demand === 'High' ? 'text-info' : 'text-warning'}`}>{t.demand}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
