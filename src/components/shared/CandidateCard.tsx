import { User, Mail, GraduationCap } from 'lucide-react';
import { Candidate, useStore } from '@/store/useStore';

interface CandidateCardProps {
  candidate: Candidate;
  showSelect?: boolean;
  draggable?: boolean;
}

export function CandidateCard({ candidate, showSelect = true }: CandidateCardProps) {
  const { selectedCandidates, toggleCandidateSelection } = useStore();
  const isSelected = selectedCandidates.includes(candidate.id);

  return (
    <div className={`glass-card-sm p-4 transition-all duration-200 hover:border-primary/40 ${isSelected ? 'border-primary/60 ring-1 ring-primary/30' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
            <User className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-sm text-foreground">{candidate.name}</h4>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Mail className="w-3 h-3" /> {candidate.email}
            </p>
          </div>
        </div>
        {showSelect && (
          <button
            onClick={() => toggleCandidateSelection(candidate.id)}
            className={`w-5 h-5 rounded border-2 transition-colors flex items-center justify-center ${
              isSelected ? 'bg-primary border-primary' : 'border-muted-foreground/40 hover:border-primary'
            }`}
          >
            {isSelected && <span className="text-primary-foreground text-xs">✓</span>}
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>CGPA: <span className="text-foreground font-semibold">{candidate.cgpa}</span></span>
        </div>
        {candidate.score && (
          <div className="badge-default text-xs">
            Score: {candidate.score}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {candidate.skills.slice(0, 4).map((skill) => (
          <span key={skill} className="badge-info text-xs">{skill}</span>
        ))}
        {candidate.skills.length > 4 && (
          <span className="text-xs text-muted-foreground">+{candidate.skills.length - 4}</span>
        )}
      </div>
    </div>
  );
}
