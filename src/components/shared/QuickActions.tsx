import { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export type QuickAction = {
  label: string;
  description: string;
  icon: LucideIcon;
  to: string;
};

export function QuickActions({ title, actions }: { title: string; actions: QuickAction[] }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="px-5 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
        {actions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-all duration-150 group"
          >
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 group-hover:gradient-primary transition-colors">
              <a.icon className="w-4 h-4 text-muted-foreground group-hover:text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground">{a.label}</p>
              <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">{a.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
