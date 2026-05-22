import { useEffect, useRef, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { MetricCard } from '@/components/shared/MetricCard';
import { useStore, Application, type ResumeAnalysis } from '@/store/useStore';
import { GraduationCap, FileText, Code, TrendingUp, Upload, Loader2, CheckCircle, Clock, XCircle, AlertCircle, Sparkles, Lightbulb } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { applicationService } from '@/services/application.service';
import { userService } from '@/services/user.service';
import { toast } from 'sonner';
import { getApiPayload } from '@/utils/apiPayload';
import { getApiErrorMessage } from '@/utils/apiError';
import { intelligenceService } from '@/services/intelligence.service';
import { OnboardingBanner } from '@/components/shared/OnboardingBanner';
import { ProfileCompletion } from '@/components/shared/ProfileCompletion';
import { QuickActions } from '@/components/shared/QuickActions';
import { ErrorState } from '@/components/shared/ErrorState';
import { Link } from 'react-router-dom';

type Profile = { cgpa: number; skills: string[]; profileScore: number; education?: string; experience?: string };

// ATS Score Ring component
function AtsRing({ score, size = 80 }: { score: number; size?: number }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(score / 10, 1);
  const dash = circ * pct;
  const color = score >= 7 ? '#10b981' : score >= 5 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-foreground leading-none">{score.toFixed(1)}</span>
        <span className="text-xs text-muted-foreground">/10</span>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user, setUser } = useStore();
  const [profile, setProfile]           = useState<Profile | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading]           = useState(true);
  const [loadError, setLoadError]       = useState<string | null>(null);
  const [uploading, setUploading]       = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [profileStrength, setProfileStrength] = useState<{
    profileStrengthScore: number;
    breakdown: Record<string, number>;
    recommendations: string[];
  } | null>(null);
  const [skillGap, setSkillGap] = useState<{
    overallMissingSkills: string[];
    rejectedSummary: string;
    companyGaps: { company: string; jobTitle: string; missingSkills: string[] }[];
    recommendedFocus: string[];
    suggestedTechnologies: string[];
  } | null>(null);

  useEffect(() => {
    intelligenceService.getProfileStrength()
      .then((res) => setProfileStrength(getApiPayload(res)))
      .catch(() => {});
    intelligenceService.getSkillGap()
      .then((res) => setSkillGap(getApiPayload(res)))
      .catch(() => {});
  }, []);

  const loadProfile = () => {
    setLoading(true);
    setLoadError(null);
    Promise.all([authService.getProfile(), applicationService.fetchApplications()])
      .then(([profileRes, appsRes]) => {
        const me = getApiPayload<{
          _id: string;
          name: string;
          email: string;
          role: 'student' | 'recruiter';
          cgpa?: number;
          skills?: string[];
          profileScore?: number;
          education?: string;
          experience?: string;
          resumeAnalysis?: ResumeAnalysis | null;
        }>(profileRes);
        const apps = getApiPayload<Application[]>(appsRes);
        setProfile({ cgpa: me.cgpa, skills: me.skills, profileScore: me.profileScore ?? 0, education: me.education, experience: me.experience });
        setUser({
          id: me._id,
          name: me.name,
          email: me.email,
          role: me.role,
          cgpa: me.cgpa,
          skills: me.skills,
          profileScore: me.profileScore ?? 0,
          resumeAnalysis: me.resumeAnalysis ?? null,
        });
        setApplications(apps);
      })
      .catch((err) => setLoadError(getApiErrorMessage(err, 'Failed to load profile')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') { toast.error('Only PDF files are accepted'); return; }

    setUploading(true);
    try {
      const res = await userService.uploadResume(file);
      const data = getApiPayload<{
        cgpa: number;
        skills: string[];
        profileScore: number;
        resumeAnalysis?: ResumeAnalysis | null;
      }>(res);
      setProfile((prev) => ({ ...prev!, cgpa: data.cgpa, skills: data.skills, profileScore: data.profileScore ?? 0 }));
      if (user) {
        setUser({
          ...user,
          cgpa: data.cgpa,
          skills: data.skills,
          profileScore: data.profileScore ?? 0,
          resumeAnalysis: data.resumeAnalysis ?? user.resumeAnalysis ?? null,
        });
      }
      toast.success('Resume processed — skills & CGPA extracted');
      intelligenceService.getProfileStrength().then((res) => setProfileStrength(getApiPayload(res))).catch(() => {});
      intelligenceService.getSkillGap().then((res) => setSkillGap(getApiPayload(res))).catch(() => {});
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const appStats = {
    total:       applications.length,
    reviewing:   applications.filter((a) => a.status === 'reviewing').length,
    shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
    rejected:    applications.filter((a) => a.status === 'rejected').length,
  };

  const completionItems = [
    { label: 'Upload resume (PDF)', done: Boolean(profile?.skills?.length) },
    { label: 'Skills extracted', done: (profile?.skills?.length ?? 0) >= 3 },
    { label: 'Apply to a job', done: applications.length > 0 },
    { label: 'AI profile insights', done: Boolean(user?.resumeAnalysis) },
  ];
  const completionScore = Math.round(
    (completionItems.filter((i) => i.done).length / completionItems.length) * 100
  );

  return (
    <DashboardLayout title="Dashboard" subtitle={user?.name}>
      <OnboardingBanner
        id="student_v1"
        title="Get started as a candidate"
        steps={[
          'Upload your PDF resume to extract skills and CGPA automatically.',
          'Browse open roles and apply — ATS scores are calculated instantly.',
          'Track applications and interview invites from your dashboard.',
        ]}
      />

      {loadError && !loading && (
        <div className="mb-5">
          <ErrorState message={loadError} onRetry={loadProfile} />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <MetricCard title="CGPA" value={loading ? '—' : (profile?.cgpa ?? 0).toFixed(1)} icon={GraduationCap} subtitle="Academic score" iconColor="gradient-primary" loading={loading} />
        <MetricCard title="ATS Score" value={loading ? '—' : `${(profile?.profileScore ?? 0).toFixed(1)}/10`} icon={TrendingUp} subtitle="Profile strength" iconColor="gradient-primary" loading={loading} />
        <MetricCard title="Applications" value={loading ? '—' : appStats.total} icon={FileText} subtitle={`${appStats.shortlisted} shortlisted`} loading={loading} />
        <MetricCard title="Skills" value={loading ? '—' : (profile?.skills?.length ?? 0)} icon={Code} subtitle="Extracted from resume" loading={loading} />
      </div>

      <div className="mb-5">
        <QuickActions
          title="Quick actions"
          actions={[
            { label: 'Find jobs', description: 'Browse and apply to open roles', icon: FileText, to: '/student/jobs' },
            { label: 'My applications', description: 'Track status and feedback', icon: Clock, to: '/student/applications' },
            { label: 'Interviews', description: 'Upcoming interview schedule', icon: TrendingUp, to: '/student/interviews' },
            { label: 'Upload resume', description: 'Refresh skills and ATS score', icon: Upload, to: '/student/dashboard' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">

          {/* ATS Profile Score card */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">ATS Profile Score</h3>
              </div>
              {profile?.profileScore ? (
                <span className={`badge-${profile.profileScore >= 7 ? 'success' : profile.profileScore >= 5 ? 'warning' : 'default'}`}>
                  {profile.profileScore >= 7 ? 'Strong' : profile.profileScore >= 5 ? 'Average' : 'Weak'}
                </span>
              ) : null}
            </div>
            <div className="px-5 py-5 flex items-center gap-6">
              {loading ? (
                <div className="w-20 h-20 rounded-full shimmer-bg flex-shrink-0" />
              ) : (
                <AtsRing score={profile?.profileScore ?? 0} size={88} />
              )}
              <div className="flex-1 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">CGPA Weight (40%)</span>
                    <span className="text-xs font-semibold text-foreground">{profile?.cgpa ?? 0}/10</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-700"
                         style={{ width: `${((profile?.cgpa ?? 0) / 10) * 100}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Skills Weight (60%)</span>
                    <span className="text-xs font-semibold text-foreground">{profile?.skills?.length ?? 0} skills</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                         style={{ width: `${Math.min(((profile?.skills?.length ?? 0) / 20) * 100, 100)}%`,
                                  background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Resume upload */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Resume</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Upload PDF to extract CGPA & skills automatically</p>
            </div>
            <div className="px-5 py-5">
              <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={handleUpload} />
              <div className="flex items-center gap-3">
                <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? 'Processing...' : 'Upload PDF Resume'}
                </button>
                {profile?.cgpa ? (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Processed — CGPA {profile.cgpa}, {profile.skills?.length ?? 0} skills
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <AlertCircle className="w-3.5 h-3.5" />
                    No resume uploaded yet
                  </div>
                )}
              </div>
            </div>
          </div>

          {user?.resumeAnalysis && (
            <div className="glass-card overflow-hidden border border-primary/15">
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-foreground">AI improvement insights</h3>
              </div>
              <div className="px-5 py-4 space-y-3 text-xs text-muted-foreground">
                {user.resumeAnalysis.professionalSummary && (
                  <p className="text-foreground/90 leading-relaxed">{user.resumeAnalysis.professionalSummary}</p>
                )}
                {(user.resumeAnalysis.missingSkills?.length ?? 0) > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-1">Skills to strengthen</p>
                    <div className="flex flex-wrap gap-1">
                      {(user.resumeAnalysis.missingSkills ?? []).map((s) => (
                        <span key={s} className="badge-warning">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {(user.resumeAnalysis.improvementSuggestions?.length ?? 0) > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5">
                    {(user.resumeAnalysis.improvementSuggestions ?? []).map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                )}
                {(user.resumeAnalysis.recommendedLearningFocus?.length ?? 0) > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-1">Recommended focus</p>
                    <div className="flex flex-wrap gap-1">
                      {(user.resumeAnalysis.recommendedLearningFocus ?? []).map((s) => (
                        <span key={s} className="badge-info">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {profileStrength && (
            <div className="glass-card overflow-hidden border border-emerald-500/20">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-semibold text-foreground">Profile strength score</h3>
                <p className="text-2xl font-bold text-primary mt-1">{profileStrength.profileStrengthScore}/100</p>
              </div>
              <div className="px-5 py-4 space-y-2 text-xs">
                {profileStrength.recommendations.map((r) => (
                  <p key={r} className="text-muted-foreground">• {r}</p>
                ))}
              </div>
            </div>
          )}

          {skillGap && (
            <div className="glass-card overflow-hidden border border-amber-500/15">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-sm font-semibold text-foreground">Skill gap intelligence</h3>
                <p className="text-xs text-muted-foreground mt-1">{skillGap.rejectedSummary}</p>
              </div>
              <div className="px-5 py-4 space-y-3 text-xs">
                {(skillGap.overallMissingSkills?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {skillGap.overallMissingSkills.map((s) => <span key={s} className="badge-warning">{s}</span>)}
                  </div>
                )}
                {skillGap.companyGaps?.slice(0, 3).map((g) => (
                  <div key={`${g.company}-${g.jobTitle}`}>
                    <p className="font-medium text-foreground">{g.jobTitle} @ {g.company}</p>
                    <p className="text-muted-foreground">Missing: {g.missingSkills.join(', ')}</p>
                  </div>
                ))}
                {(skillGap.suggestedTechnologies?.length ?? 0) > 0 && (
                  <p className="text-muted-foreground">Learn next: {skillGap.suggestedTechnologies.join(', ')}</p>
                )}
              </div>
            </div>
          )}

          {/* Skills */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">Extracted Skills</h3>
              {profile?.skills?.length ? (
                <span className="badge-neutral">{profile.skills.length} detected</span>
              ) : null}
            </div>
            <div className="px-5 py-4">
              {loading ? (
                <div className="flex flex-wrap gap-2">
                  {[...Array(8)].map((_, i) => <div key={i} className="h-6 w-16 shimmer-bg rounded-full" />)}
                </div>
              ) : profile?.skills?.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((skill, i) => (
                    <span key={skill} className="badge-info animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Code className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No skills extracted yet.</p>
                  <p className="text-xs text-muted-foreground mt-1">Upload your resume to get started.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: profile info + application summary */}
        <div className="space-y-5">
          <ProfileCompletion score={completionScore} items={completionItems} />

          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Profile</h3>
            </div>
            <div className="px-5 py-4 space-y-3">
              {[
                { label: 'Name',  value: user?.name },
                { label: 'Email', value: user?.email },
                { label: 'Role',  value: 'Student' },
                { label: 'CGPA',  value: profile?.cgpa ? `${profile.cgpa} / 10` : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{label}</span>
                  <span className="text-xs font-semibold text-foreground truncate max-w-[140px]">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Application summary */}
          <div className="glass-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Applications</h3>
            </div>
            {loading ? (
              <div className="px-5 py-4 space-y-3">
                {[...Array(4)].map((_, i) => <div key={i} className="h-8 shimmer-bg rounded-lg" />)}
              </div>
            ) : applications.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No applications yet.</p>
                <p className="text-xs text-muted-foreground mt-1 mb-3">Browse jobs to apply.</p>
                <Link to="/student/jobs" className="btn-primary text-xs inline-flex">Browse jobs</Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {[
                  { label: 'Total',       value: appStats.total,       color: 'text-blue-500',    bg: 'bg-blue-500/10',    icon: Clock },
                  { label: 'In Review',   value: appStats.reviewing,   color: 'text-amber-500',   bg: 'bg-amber-500/10',   icon: TrendingUp },
                  { label: 'Shortlisted', value: appStats.shortlisted, color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle },
                  { label: 'Rejected',    value: appStats.rejected,    color: 'text-red-500',     bg: 'bg-red-500/10',     icon: XCircle },
                ].map(({ label, value, color, bg, icon: Icon }) => (
                  <div key={label} className="flex items-center justify-between px-5 py-3 hover:bg-secondary/40 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                        <Icon className={`w-3.5 h-3.5 ${color}`} />
                      </div>
                      <span className="text-sm text-foreground">{label}</span>
                    </div>
                    <span className="text-sm font-bold text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
