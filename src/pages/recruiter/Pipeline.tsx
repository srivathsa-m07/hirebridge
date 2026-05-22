import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { useStore, Candidate, Job } from '@/store/useStore';
import { Search, Loader2, ChevronRight, Send, CheckCircle2, Trophy, Medal, User2, Star, Lightbulb, GitCompare, BarChart3, StickyNote, Download, ShieldAlert, Calendar, MessageSquare } from 'lucide-react';
import { ActivityTimeline } from '@/components/enterprise/ActivityTimeline';
import { enterpriseService } from '@/services/enterprise.service';
import { recruiterService } from '@/services/recruiter.service';
import { applicationService } from '@/services/application.service';
import { intelligenceService } from '@/services/intelligence.service';
import { ComparePanel } from '@/components/shared/ComparePanel';
import { toast } from 'sonner';
import { getApiPayload, getApiPayloadArray } from '@/utils/apiPayload';

// ── Stage color map ───────────────────────────────────────────────────────────
const stageStyle = (stage: string, isApplied: boolean, isSelected: boolean) => {
  if (isApplied)   return { dot: 'bg-amber-400',   header: 'from-amber-500/8 to-amber-500/3',   border: 'border-amber-500/20'   };
  if (isSelected)  return { dot: 'bg-emerald-400', header: 'from-emerald-500/8 to-emerald-500/3', border: 'border-emerald-500/20' };
  return             { dot: 'bg-blue-400',    header: 'from-blue-500/8 to-blue-500/3',    border: 'border-blue-500/20'    };
};

// ── Rank badge ────────────────────────────────────────────────────────────────
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Trophy className="w-3.5 h-3.5 text-amber-500" />;
  if (rank === 2) return <Medal  className="w-3.5 h-3.5 text-slate-400" />;
  if (rank === 3) return <Star   className="w-3.5 h-3.5 text-amber-700" />;
  return <span className="text-xs font-bold text-muted-foreground">#{rank}</span>;
}

// ── Score pill ────────────────────────────────────────────────────────────────
function ScorePill({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className={`flex flex-col items-center px-2.5 py-1.5 rounded-lg border ${color}`}>
      <span className="text-xs font-bold leading-none">{value}</span>
      <span className="text-xs text-muted-foreground leading-none mt-0.5">{label}</span>
    </div>
  );
}

type ShortlistRec = {
  applicationId: string;
  name: string;
  atsScore: number;
  totalScore: number;
  matchConfidence: number;
  strengthSummary: string;
  riskGapSummary: string;
};

type JobInsights = {
  totalApplicants: number;
  qualifiedCandidates: number;
  averageAtsScore: number;
  topSkills: { skill: string; count: number }[];
  bottlenecks: { severity: string; message: string; recommendation: string }[];
  strongestCluster: { label: string; count: number; avgScore: number };
};

export default function RecruiterPipeline() {
  const { candidates, setCandidates, selectedCandidates, toggleCandidateSelection, setCompareOpen, compareOpen } = useStore();
  const [jobs, setJobs]               = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [search, setSearch]           = useState('');
  const [loading, setLoading]         = useState(true);
  const [processing, setProcessing]   = useState(false);
  const [completing, setCompleting]   = useState(false);
  const [pendingScores, setPendingScores]   = useState<Record<string, Record<string, string>>>({});
  const [pendingFeedback, setPendingFeedback] = useState<Record<string, string>>({});
  const [recommendations, setRecommendations] = useState<ShortlistRec[]>([]);
  const [jobInsights, setJobInsights] = useState<JobInsights | null>(null);
  const [noteDraft, setNoteDraft] = useState<Record<string, string>>({});
  const [collabDraft, setCollabDraft] = useState<Record<string, string>>({});
  const [scheduleDraft, setScheduleDraft] = useState<Record<string, { start: string; end: string; interviewer: string; link: string }>>({});
  const [advSkills, setAdvSkills] = useState('');
  const [minAts, setMinAts] = useState('');
  const [searchFilterIds, setSearchFilterIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    recruiterService.fetchJobs()
      .then((res) => {
        const data = getApiPayloadArray<Job>(res);
        setJobs(data);
        if (data.length > 0) setSelectedJobId(data[0].id);
      })
      .catch(() => toast.error('Failed to load jobs'));
  }, []);

  const loadCandidates = (jobId: string) => {
    setLoading(true);
    applicationService.fetchApplications()
      .then((res) => {
        const data = getApiPayloadArray<Candidate>(res);
        const forJob = data.filter((c) => c.jobId === jobId);
        setCandidates(forJob);
      })
      .catch(() => toast.error('Failed to load candidates'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (!selectedJobId) return; loadCandidates(selectedJobId); }, [selectedJobId]);

  useEffect(() => {
    if (!selectedJobId) return;
    Promise.all([
      intelligenceService.getShortlist(selectedJobId),
      intelligenceService.getJobInsights(selectedJobId),
    ])
      .then(([recRes, insRes]) => {
        setRecommendations(getApiPayloadArray<ShortlistRec>(recRes));
        setJobInsights(getApiPayload<JobInsights>(insRes));
      })
      .catch(() => { /* optional panels */ });
  }, [selectedJobId]);

  const exportCsv = async () => {
    if (!selectedJobId) return;
    try {
      const res = await enterpriseService.exportPipelineCsv(selectedJobId);
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pipeline-${selectedJobId}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Report exported');
    } catch {
      toast.error('Export failed');
    }
  };

  const submitCollab = async (applicationId: string) => {
    const content = collabDraft[applicationId]?.trim();
    if (!content) return;
    try {
      await enterpriseService.addCollaborationComment(applicationId, content);
      toast.success('Team comment posted');
      setCollabDraft((p) => ({ ...p, [applicationId]: '' }));
    } catch {
      toast.error('Failed to post comment');
    }
  };

  const scheduleInterview = async (applicationId: string) => {
    const d = scheduleDraft[applicationId];
    if (!d?.start || !d?.end) {
      toast.error('Set interview start and end');
      return;
    }
    try {
      await enterpriseService.scheduleInterview({
        applicationId,
        interviewerName: d.interviewer || 'Interviewer',
        slotStart: d.start,
        slotEnd: d.end,
        meetingLink: d.link,
      });
      toast.success('Interview scheduled');
    } catch {
      toast.error('Scheduling failed');
    }
  };

  const submitNote = async (applicationId: string) => {
    const content = noteDraft[applicationId]?.trim();
    if (!content) return;
    try {
      await applicationService.addNote(applicationId, content, false);
      toast.success('Note saved');
      setNoteDraft((p) => ({ ...p, [applicationId]: '' }));
      loadCandidates(selectedJobId);
    } catch {
      toast.error('Failed to save note');
    }
  };

  const selectedJob         = jobs.find((j) => j.id === selectedJobId);
  const isPipelineCompleted = selectedJob?.pipelineCompleted ?? false;
  const roundTitles         = (selectedJob?.rounds ?? []).map((r) => r.title);
  const activeStages        = ['Applied', ...roundTitles, 'Selected'];
  const lastRound           = roundTitles[roundTitles.length - 1] ?? null;

  const filtered = candidates.filter((c) => {
    if (searchFilterIds && !searchFilterIds.has(c.id)) return false;
    return (
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.skills ?? []).some((s) => s.toLowerCase().includes(search.toLowerCase()))
    );
  });
  const byStage = (stage: string) =>
    [...filtered.filter((c) => c.stage === stage)].sort((a, b) => b.totalScore - a.totalScore);

  const allScored = (stage: string): boolean => {
    const roundDef = selectedJob?.rounds.find((r) => r.title === stage);
    if (!roundDef) return true;
    const sc = byStage(stage);
    if (sc.length === 0) return false;
    return sc.every((c) => {
      if (c.roundScores.find((r) => r.round === stage)) return true;
      const p = pendingScores[c.id]?.[stage];
      return p !== undefined && p !== '';
    });
  };

  const handleScoreChange = (appId: string, round: string, value: string) =>
    setPendingScores((prev) => ({ ...prev, [appId]: { ...(prev[appId] || {}), [round]: value } }));

  const submitScore = async (appId: string, round: string) => {
    const scoreStr = pendingScores[appId]?.[round];
    if (!scoreStr && scoreStr !== '0') return;
    const score = parseFloat(scoreStr);
    if (isNaN(score)) { toast.error('Invalid score'); return; }
    try {
      const res = await applicationService.scoreRound({ applicationId: appId, round, score });
      const data = getApiPayload<Record<string, unknown>>(res);
      setCandidates(candidates.map((c) => c.id === appId ? { ...c, ...data } : c));
      toast.success('Score saved');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to save score'); }
  };

  const handleProcessRound = async (currentStage: string) => {
    if (!selectedJob) return;
    const stageIdx = activeStages.indexOf(currentStage);
    const nextStage = activeStages[stageIdx + 1];
    if (!nextStage) return;
    const isFinalRound = currentStage === lastRound;
    const totalRounds = roundTitles.length;
    const currentRoundIndex = roundTitles.indexOf(currentStage);
    setProcessing(true);
    try {
      const res = await applicationService.processRound({ jobId: selectedJobId, currentStage, nextStage, isFinalRound, totalRounds, currentRoundIndex });
      const data = getApiPayload<{ promoted: number; rejected: number }>(res);
      toast.success(`Promoted ${data.promoted ?? 0}${(data.rejected ?? 0) > 0 ? `, rejected ${data.rejected}` : ''}`);
      loadCandidates(selectedJobId);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Processing failed'); }
    finally { setProcessing(false); }
  };

  const handleFeedbackChange = (appId: string, value: string) =>
    setPendingFeedback((prev) => ({ ...prev, [appId]: value }));

  const submitFeedback = async (appId: string) => {
    const feedback = pendingFeedback[appId] ?? '';
    try {
      await applicationService.saveFeedback({ applicationId: appId, feedback });
      setCandidates(candidates.map((c) => c.id === appId ? { ...c, feedback } : c));
      toast.success('Feedback saved');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to save feedback'); }
  };

  const handleCompletePipeline = async () => {
    if (!selectedJob || !lastRound) return;
    setCompleting(true);
    try {
      const remaining = byStage(lastRound);
      await Promise.all(remaining.map((c) => applicationService.saveFeedback({ applicationId: c.id, feedback: pendingFeedback[c.id] ?? c.feedback ?? '' })));
      await applicationService.completePipeline(selectedJobId, lastRound);
      toast.success('Pipeline completed — feedback sent');
      const jobsRes = await recruiterService.fetchJobs();
      const updatedJobs = getApiPayloadArray<Job>(jobsRes);
      setJobs(updatedJobs);
      loadCandidates(selectedJobId);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to complete pipeline'); }
    finally { setCompleting(false); }
  };

  const scoreValue = (c: Candidate, stage: string) => {
    const pending = pendingScores[c.id]?.[stage];
    if (pending !== undefined) return pending;
    const saved = c.roundScores.find((r) => r.round === stage);
    return saved ? String(saved.score) : '';
  };

  // ── Completed view ────────────────────────────────────────────────────────
  if (isPipelineCompleted) {
    const selected = byStage('Selected');
    return (
      <DashboardLayout title="Pipeline" subtitle="Completed">
        <div className="flex gap-3 mb-5">
          <select className="input-dark min-w-[220px]" value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}{j.pipelineCompleted ? ' ✓' : ''}</option>)}
          </select>
        </div>
        <div className="glass-card overflow-hidden animate-fade-in">
          <div className="px-6 py-5 border-b border-border flex items-center gap-3"
               style={{ background: 'linear-gradient(135deg, hsl(142 72% 29% / 0.06), hsl(142 72% 29% / 0.02))' }}>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Pipeline Completed</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {selected.length} candidate{selected.length !== 1 ? 's' : ''} selected for <span className="font-medium text-foreground">{selectedJob?.title}</span>
              </p>
            </div>
          </div>
          {selected.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">No candidates were selected.</div>
          ) : (
            <div className="divide-y divide-border">
              {selected.map((c, i) => (
                <div key={c.id} className="flex items-center gap-4 px-6 py-4 hover:bg-secondary/30 transition-colors animate-fade-in"
                     style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                       style={{ background: i === 0 ? 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))' : 'hsl(var(--secondary))' }}>
                    {i < 3 ? <RankBadge rank={i + 1} /> : <span className="text-xs font-bold text-muted-foreground">#{i+1}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.email}</p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(c.skills ?? []).slice(0, 5).map((s) => <span key={s} className="badge-info">{s}</span>)}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <ScorePill label="CGPA"  value={c.cgpa}           color="border-border bg-secondary/50 text-foreground" />
                    <ScorePill label="ATS"   value={`${c.atsScore}/10`} color="border-primary/20 bg-primary/8 text-primary" />
                    <ScorePill label="Total" value={c.totalScore}     color="border-emerald-500/20 bg-emerald-500/8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DashboardLayout>
    );
  }

  // ── Main pipeline view ────────────────────────────────────────────────────
  return (
    <DashboardLayout title="Pipeline" subtitle={selectedJob?.title || 'Select a job'}>
      {compareOpen && <ComparePanel />}

      {jobInsights && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <div className="glass-card p-3"><p className="text-xs text-muted-foreground">Applicants</p><p className="text-xl font-bold">{jobInsights.totalApplicants}</p></div>
          <div className="glass-card p-3"><p className="text-xs text-muted-foreground">Qualified</p><p className="text-xl font-bold">{jobInsights.qualifiedCandidates}</p></div>
          <div className="glass-card p-3"><p className="text-xs text-muted-foreground">Avg ATS</p><p className="text-xl font-bold">{jobInsights.averageAtsScore}/10</p></div>
          <div className="glass-card p-3"><p className="text-xs text-muted-foreground">Top cluster</p><p className="text-sm font-semibold">{jobInsights.strongestCluster.label}</p><p className="text-xs text-muted-foreground">avg {jobInsights.strongestCluster.avgScore} ATS</p></div>
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="glass-card p-4 mb-4 border border-primary/15">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-3"><Lightbulb className="w-4 h-4 text-primary" /> AI shortlist assistant</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recommendations.slice(0, 6).map((r) => (
              <div key={r.applicationId} className="rounded-lg border border-border p-3 bg-secondary/30">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm">{r.name}</span>
                  <span className="badge-success text-[10px]">{r.matchConfidence}% fit</span>
                </div>
                <p className="text-xs text-muted-foreground">ATS {r.atsScore} · Total {r.totalScore}</p>
                <p className="text-xs mt-2 line-clamp-2">{r.strengthSummary}</p>
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 line-clamp-1">{r.riskGapSummary}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Recommendations assist review — final decisions remain with recruiters.</p>
        </div>
      )}

      {jobInsights?.bottlenecks && jobInsights.bottlenecks.length > 0 && (
        <div className="glass-card p-4 mb-4 border border-amber-500/20">
          <h3 className="text-sm font-semibold flex items-center gap-2 mb-2"><BarChart3 className="w-4 h-4 text-amber-500" /> Pipeline bottlenecks</h3>
          <ul className="space-y-2 text-xs">
            {jobInsights.bottlenecks.map((b, i) => (
              <li key={i} className="border-l-2 border-amber-500 pl-3">
                <p className="font-medium text-foreground">{b.message}</p>
                <p className="text-muted-foreground">{b.recommendation}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <select className="input-dark min-w-[220px]" value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
          {jobs.length === 0 && <option value="">No jobs posted</option>}
          {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
        </select>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search candidates or skills..." value={search}
            onChange={(e) => setSearch(e.target.value)} className="input-dark w-full pl-10" />
        </div>
        {selectedJob && (
          <div className="flex items-center gap-2 px-4 py-2 glass-card flex-shrink-0">
            <span className="text-xs text-muted-foreground">Positions:</span>
            <span className="text-sm font-bold text-foreground">{selectedJob.positions}</span>
          </div>
        )}
        <button
          type="button"
          className="btn-secondary flex-shrink-0 flex items-center gap-2"
          onClick={() => {
            if (selectedCandidates.length < 2) toast.error('Select at least 2 candidates to compare');
            else setCompareOpen(true);
          }}
        >
          <GitCompare className="w-4 h-4" />
          Compare ({selectedCandidates.length})
        </button>
        <button type="button" className="btn-secondary flex-shrink-0 flex items-center gap-2" onClick={exportCsv}>
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 flex flex-wrap gap-2 items-end">
          <input className="input-dark text-xs flex-1 min-w-[140px]" placeholder="Filter skills (comma)" value={advSkills} onChange={(e) => setAdvSkills(e.target.value)} />
          <input className="input-dark text-xs w-24" placeholder="Min ATS" value={minAts} onChange={(e) => setMinAts(e.target.value)} />
          <button
            type="button"
            className="btn-secondary text-xs"
            onClick={async () => {
              if (!selectedJobId) return;
              try {
                const res = await enterpriseService.searchCandidates({
                  jobId: selectedJobId,
                  skills: advSkills || undefined,
                  minAts: minAts ? parseFloat(minAts) : undefined,
                });
                const data = getApiPayload<{ items: { applicationId: string }[] }>(res);
                setSearchFilterIds(new Set((data.items || []).map((i) => i.applicationId)));
                toast.success('Advanced filters applied');
              } catch {
                toast.error('Search failed');
              }
            }}
          >
            Apply filters
          </button>
          <button type="button" className="btn-ghost text-xs" onClick={() => setSearchFilterIds(null)}>
            Clear
          </button>
        </div>
        {selectedJobId && <ActivityTimeline entityType="job" entityId={selectedJobId} title="Job activity" />}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading pipeline...</p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-1 px-1">
          <div className="flex gap-4 min-w-max pb-4">

            {/* Active stage columns */}
            {activeStages.map((stage, stageIdx) => {
              const stageCandidates = byStage(stage);
              const roundDef        = selectedJob?.rounds.find((r) => r.title === stage);
              const isSelected      = stage === 'Selected';
              const isApplied       = stage === 'Applied';
              const canProcess      = !isSelected && !(isApplied && roundTitles.length === 0);
              const nextStage       = activeStages[stageIdx + 1];
              const isFinalRound    = stage === lastRound;
              const finalRoundProcessed = isFinalRound && byStage('Selected').length > 0;
              const ss              = stageStyle(stage, isApplied, isSelected);
              const scored          = allScored(stage);

              return (
                <div key={stage} className="w-76 flex-shrink-0" style={{ width: '300px' }}>
                  {/* Column header */}
                  <div className={`flex items-center justify-between mb-3 px-4 py-3 rounded-xl border bg-gradient-to-r ${ss.header} ${ss.border}`}>
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${ss.dot}`} />
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-foreground truncate">{stage}</h3>
                        <span className="text-xs text-muted-foreground">{stageCandidates.length} candidate{stageCandidates.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    {canProcess && !isSelected && (
                      finalRoundProcessed ? (
                        <button onClick={handleCompletePipeline} disabled={completing}
                          className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:opacity-80 disabled:opacity-40 transition-opacity ml-2 flex-shrink-0">
                          {completing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          Send
                        </button>
                      ) : (
                        <button onClick={() => handleProcessRound(stage)}
                          disabled={processing || stageCandidates.length === 0 || !scored}
                          title={!scored ? 'Score all candidates first' : `Process → ${nextStage}`}
                          className="flex items-center gap-1 text-xs font-semibold text-primary hover:opacity-80 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity ml-2 flex-shrink-0">
                          {processing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ChevronRight className="w-3.5 h-3.5" />}
                          {!scored && stageCandidates.length > 0 ? 'Score All' : 'Process'}
                        </button>
                      )
                    )}
                  </div>

                  {/* Cards */}
                  <div className="space-y-2.5">
                    {stageCandidates.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 px-4 rounded-xl border border-dashed border-border text-center">
                        <User2 className="w-6 h-6 text-muted-foreground/40 mb-2" />
                        <p className="text-xs font-medium text-muted-foreground">No candidates</p>
                      </div>
                    ) : (
                      stageCandidates.map((c, rank) => {
                        const savedScore = c.roundScores.find((r) => r.round === stage);
                        const isScored   = !!savedScore || (pendingScores[c.id]?.[stage] !== undefined && pendingScores[c.id]?.[stage] !== '');

                        return (
                          <div key={c.id}
                               className={`glass-card p-4 space-y-3 transition-all hover:border-primary/25 animate-fade-in ${rank === 0 && stageCandidates.length > 1 ? 'ring-1 ring-primary/15' : ''}`}
                               style={{ animationDelay: `${rank * 40}ms` }}>
                            {/* Name + rank */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="checkbox"
                                    className="rounded border-border"
                                    checked={selectedCandidates.includes(c.id)}
                                    onChange={() => toggleCandidateSelection(c.id)}
                                    title="Select for comparison"
                                  />
                                  <p className="text-sm font-semibold text-foreground leading-tight truncate">{c.name}</p>
                                  {rank < 3 && <RankBadge rank={rank + 1} />}
                                </div>
                                <p className="text-xs text-muted-foreground truncate mt-0.5">{c.email}</p>
                                {(c.resumeIntegrity?.riskScore ?? 0) >= 20 && (
                                  <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                                    <ShieldAlert className="w-3 h-3" />
                                    Resume risk {c.resumeIntegrity?.riskScore}% — review recommended
                                  </p>
                                )}
                              </div>
                              {isScored && roundDef && (
                                <span className="badge-success flex-shrink-0 text-xs">Scored</span>
                              )}
                            </div>

                            {/* Score pills */}
                            <div className="flex gap-2">
                              <ScorePill label="CGPA"  value={c.cgpa}             color="border-border bg-secondary/60 text-foreground" />
                              <ScorePill label="ATS"   value={`${c.atsScore}/10`} color="border-primary/20 bg-primary/8 text-primary" />
                              <ScorePill label="Total" value={c.totalScore}       color="border-emerald-500/20 bg-emerald-500/8 text-emerald-600 dark:text-emerald-400" />
                            </div>

                            {/* Skills */}
                            <div className="flex flex-wrap gap-1">
                              {(c.skills ?? []).slice(0, 3).map((s) => <span key={s} className="badge-info">{s}</span>)}
                              {(c.skills ?? []).length > 3 && <span className="badge-neutral">+{(c.skills ?? []).length - 3}</span>}
                            </div>

                            {(c.jobMatchInsights || c.resumeAnalysis) && (
                              <details className="text-xs border-t border-border pt-2.5 mt-1">
                                <summary className="cursor-pointer list-none flex items-center gap-1.5 text-primary font-semibold [&::-webkit-details-marker]:hidden">
                                  <Lightbulb className="w-3.5 h-3.5 flex-shrink-0" />
                                  AI recruiter insights
                                </summary>
                                <div className="mt-2 space-y-2 text-muted-foreground">
                                  {c.jobMatchInsights?.compatibilityPercent != null && (
                                    <p><span className="text-foreground">Compatibility: </span>{c.jobMatchInsights.compatibilityPercent}%</p>
                                  )}
                                  {c.jobMatchInsights?.aiSummary && (
                                    <p className="text-foreground/90 leading-relaxed">{c.jobMatchInsights.aiSummary}</p>
                                  )}
                                  {c.jobMatchInsights?.recruiterInsights && (
                                    <p className="text-foreground/90 leading-relaxed">{c.jobMatchInsights.recruiterInsights}</p>
                                  )}
                                  {(c.jobMatchInsights?.candidateStrengths?.length ?? 0) > 0 && (
                                    <div>
                                      <p className="text-foreground font-medium mb-0.5">Strengths</p>
                                      <ul className="list-disc pl-4 space-y-0.5">
                                        {(c.jobMatchInsights!.candidateStrengths ?? []).map((s) => <li key={s}>{s}</li>)}
                                      </ul>
                                    </div>
                                  )}
                                  {(c.jobMatchInsights?.matchedSkills?.length ?? 0) > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {(c.jobMatchInsights!.matchedSkills ?? []).map((s) => (
                                        <span key={s} className="badge-success text-[10px]">{s}</span>
                                      ))}
                                    </div>
                                  )}
                                  {(c.jobMatchInsights?.missingSkills?.length ?? 0) > 0 && (
                                    <div>
                                      <p className="text-foreground font-medium mb-0.5">Missing vs role</p>
                                      <div className="flex flex-wrap gap-1">
                                        {(c.jobMatchInsights!.missingSkills ?? []).map((s) => (
                                          <span key={s} className="badge-warning text-[10px]">{s}</span>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {c.resumeAnalysis?.professionalSummary && (
                                    <p className="text-foreground/85 italic border-l-2 border-primary/30 pl-2">
                                      {c.resumeAnalysis.professionalSummary}
                                    </p>
                                  )}
                                </div>
                              </details>
                            )}

                            <div className="flex gap-1 pt-1 border-t border-border">
                              <input
                                type="text"
                                placeholder="Recruiter note..."
                                className="input-dark text-xs flex-1 py-1"
                                value={noteDraft[c.id] ?? ''}
                                onChange={(e) => setNoteDraft((p) => ({ ...p, [c.id]: e.target.value }))}
                              />
                              <button type="button" onClick={() => submitNote(c.id)} className="btn-secondary text-xs px-2 py-1" title="Save note">
                                <StickyNote className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex gap-1 border-t border-border pt-1">
                              <input
                                type="text"
                                placeholder="Team comment..."
                                className="input-dark text-xs flex-1 py-1"
                                value={collabDraft[c.id] ?? ''}
                                onChange={(e) => setCollabDraft((p) => ({ ...p, [c.id]: e.target.value }))}
                              />
                              <button type="button" onClick={() => submitCollab(c.id)} className="btn-secondary text-xs px-2 py-1" title="Post comment">
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <details className="text-xs border-t border-border pt-2">
                              <summary className="cursor-pointer flex items-center gap-1 text-muted-foreground">
                                <Calendar className="w-3 h-3" /> Schedule interview
                              </summary>
                              <div className="mt-2 space-y-1">
                                <input type="datetime-local" className="input-dark w-full text-xs" onChange={(e) => setScheduleDraft((p) => ({ ...p, [c.id]: { ...(p[c.id] || { end: '', interviewer: '', link: '' }), start: e.target.value } }))} />
                                <input type="datetime-local" className="input-dark w-full text-xs" onChange={(e) => setScheduleDraft((p) => ({ ...p, [c.id]: { ...(p[c.id] || { start: '', interviewer: '', link: '' }), end: e.target.value } }))} />
                                <input type="text" placeholder="Interviewer" className="input-dark w-full text-xs" onChange={(e) => setScheduleDraft((p) => ({ ...p, [c.id]: { ...(p[c.id] || { start: '', end: '', link: '' }), interviewer: e.target.value } }))} />
                                <button type="button" className="btn-primary text-xs w-full py-1" onClick={() => scheduleInterview(c.id)}>Schedule</button>
                              </div>
                            </details>

                            {/* Score input */}
                            {roundDef && (
                              <div className="flex items-center gap-2 pt-2.5 border-t border-border">
                                <input
                                  type="number" min={0} max={roundDef.maxScore}
                                  placeholder={`0 – ${roundDef.maxScore}`}
                                  className="input-dark text-sm py-1.5 flex-1 text-center font-semibold"
                                  value={scoreValue(c, stage)}
                                  onChange={(e) => handleScoreChange(c.id, stage, e.target.value)}
                                  onBlur={() => submitScore(c.id, stage)}
                                />
                                <button onClick={() => submitScore(c.id, stage)} className="btn-primary text-xs py-1.5 px-3 flex-shrink-0">
                                  Save
                                </button>
                              </div>
                            )}

                            {/* Feedback */}
                            {isFinalRound && finalRoundProcessed && (
                              <div className="space-y-2 pt-2.5 border-t border-border">
                                <p className="section-label">Feedback (optional)</p>
                                <textarea rows={2} placeholder="Constructive feedback for this candidate..."
                                  className="input-dark text-xs w-full resize-none"
                                  value={pendingFeedback[c.id] ?? c.feedback ?? ''}
                                  onChange={(e) => handleFeedbackChange(c.id, e.target.value)} />
                                <button onClick={() => submitFeedback(c.id)} className="btn-secondary text-xs py-1.5 w-full">
                                  Save Feedback
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}

            {/* Rejected column */}
            <div className="flex-shrink-0" style={{ width: '300px' }}>
              <div className="flex items-center justify-between mb-3 px-4 py-3 rounded-xl border bg-gradient-to-r from-red-500/8 to-red-500/3 border-red-500/20">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400 flex-shrink-0" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Rejected</h3>
                    <span className="text-xs text-muted-foreground">{byStage('Rejected').length} candidate{byStage('Rejected').length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2.5">
                {byStage('Rejected').length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 px-4 rounded-xl border border-dashed border-border text-center">
                    <p className="text-xs font-medium text-muted-foreground">No rejections yet</p>
                  </div>
                ) : (
                  byStage('Rejected').map((c) => (
                    <div key={c.id} className="glass-card p-4 opacity-60 hover:opacity-90 transition-opacity">
                      <p className="text-sm font-semibold text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                      <div className="flex gap-2 mt-2.5">
                        <ScorePill label="ATS"   value={`${c.atsScore}/10`} color="border-border bg-secondary/50 text-muted-foreground" />
                        <ScorePill label="Total" value={c.totalScore}       color="border-border bg-secondary/50 text-muted-foreground" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
