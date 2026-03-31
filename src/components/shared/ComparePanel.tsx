import { X, User, Mail, GraduationCap, Code, Folder } from 'lucide-react';
import { useStore } from '@/store/useStore';

export function ComparePanel() {
  const { candidates, selectedCandidates, setCompareOpen, toggleCandidateSelection, clearSelection } = useStore();
  const selected = candidates.filter((c) => selectedCandidates.includes(c.id));

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="glass-card w-full max-w-5xl max-h-[90vh] overflow-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-bold text-xl text-foreground">ALPHA COMPARE</h2>
            <p className="text-sm text-muted-foreground">Side-by-side candidate analysis</p>
          </div>
          <button
            onClick={() => { setCompareOpen(false); clearSelection(); }}
            className="p-2 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {selected.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">No candidates selected for comparison.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {selected.map((c) => (
              <div key={c.id} className="glass-card-sm p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center">
                      <User className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{c.name}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {c.email}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleCandidateSelection(c.id)}
                    className="p-1.5 rounded-lg hover:bg-destructive/20 text-destructive transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">CGPA:</span>
                  <span className="font-bold text-foreground">{c.cgpa}</span>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Code className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {c.skills.map((s) => (
                      <span key={s} className="badge-info text-xs">{s}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Folder className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Projects</span>
                  </div>
                  {c.projects.map((p) => (
                    <div key={p.name} className="bg-secondary/50 rounded-lg p-3 mb-2">
                      <p className="text-sm font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{p.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {p.tech.map((t) => (
                          <span key={t} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{t}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
