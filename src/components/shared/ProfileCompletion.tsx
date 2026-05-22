import { Progress } from '@/components/ui/progress';

type ProfileCompletionProps = {
  score: number;
  items: { label: string; done: boolean }[];
};

export function ProfileCompletion({ score, items }: ProfileCompletionProps) {
  const pct = Math.min(100, Math.max(0, score));

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold text-foreground">Profile completion</p>
        <span className="text-xs font-bold text-primary">{pct}%</span>
      </div>
      <Progress value={pct} className="h-2 mb-3" />
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-xs">
            <span
              className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.done ? 'bg-emerald-500' : 'bg-muted-foreground/40'}`}
            />
            <span className={item.done ? 'text-foreground' : 'text-muted-foreground'}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
