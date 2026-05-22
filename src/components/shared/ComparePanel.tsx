import { useEffect, useState } from 'react';
import { X, Loader2, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { intelligenceService } from '@/services/intelligence.service';
import { getApiPayloadArray } from '@/utils/apiPayload';
import { toast } from 'sonner';

interface CompareRow {
  applicationId: string;
  name: string;
  email: string;
  cgpa: number;
  atsScore: number;
  totalScore: number;
  skills: string[];
  strengths: string[];
  weaknesses: string[];
  roundScores: { round: string; score: number }[];
  hiringRecommendation: string;
}

export function ComparePanel() {
  const { candidates, selectedCandidates, setCompareOpen, toggleCandidateSelection, clearSelection } = useStore();
  const selected = candidates.filter((c) => selectedCandidates.includes(c.id));
  const [rows, setRows] = useState<CompareRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selected.length === 0) {
      setRows([]);
      return;
    }
    setLoading(true);
    intelligenceService
      .compareCandidates(selected.map((c) => c.id))
      .then((res) => setRows(getApiPayloadArray<CompareRow>(res)))
      .catch(() => toast.error('Failed to load comparison'))
      .finally(() => setLoading(false));
  }, [selectedCandidates.join(',')]);

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="glass-card w-full max-w-6xl max-h-[90vh] overflow-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-semibold text-xl text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Candidate comparison
            </h2>
            <p className="text-sm text-muted-foreground">ATS, skills, rounds, and AI hiring guidance</p>
          </div>
          <button
            type="button"
            onClick={() => { setCompareOpen(false); clearSelection(); }}
            className="p-2 rounded-xl hover:bg-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}
        {!loading && selected.length === 0 && (
          <p className="text-muted-foreground text-center py-12">Select candidates from the pipeline to compare.</p>
        )}
        {!loading && selected.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rows.map((c) => (
              <div key={c.applicationId} className="glass-card p-4 flex flex-col gap-3 border border-border">
                <div className="flex justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm truncate">{c.name}</h3>
                    <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                  </div>
                  <button type="button" onClick={() => toggleCandidateSelection(c.applicationId)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-secondary/60 py-2">
                    <div className="font-bold">{c.atsScore}</div>
                    <div className="text-muted-foreground">ATS</div>
                  </div>
                  <div className="rounded-lg bg-secondary/60 py-2">
                    <div className="font-bold">{c.totalScore}</div>
                    <div className="text-muted-foreground">Total</div>
                  </div>
                  <div className="rounded-lg bg-secondary/60 py-2">
                    <div className="font-bold">{c.cgpa}</div>
                    <div className="text-muted-foreground">CGPA</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(c.skills ?? []).slice(0, 8).map((s) => (
                    <span key={s} className="badge-info text-[10px]">{s}</span>
                  ))}
                </div>
                {c.hiringRecommendation && (
                  <p className="text-xs bg-primary/5 border border-primary/15 rounded-lg p-2 leading-relaxed">
                    {c.hiringRecommendation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
