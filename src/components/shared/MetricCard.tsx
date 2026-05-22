import { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  iconColor?: string;
  loading?: boolean;
}

export function MetricCard({ title, value, subtitle, icon: Icon, trend, iconColor, loading }: MetricCardProps) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const isPrimary = iconColor === 'gradient-primary';

  return (
    <div ref={ref} className={`glass-card p-5 ${visible ? 'animate-fade-in' : 'opacity-0'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="section-label mb-2">{title}</p>
          {loading ? (
            <div className="h-7 w-20 shimmer-bg rounded mb-1" />
          ) : (
            <p className="text-2xl font-bold text-foreground leading-none tracking-tight">{value}</p>
          )}
          {subtitle && !loading && <p className="text-xs text-muted-foreground mt-1.5">{subtitle}</p>}
          {trend && !loading && (
            <p className={`text-xs mt-1.5 font-semibold flex items-center gap-1 ${trend.positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
              <span className="text-base leading-none">{trend.positive ? '↑' : '↓'}</span>
              {trend.value}
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isPrimary ? '' : 'bg-secondary'}`}
             style={isPrimary ? { background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))' } : {}}>
          <Icon className="w-5 h-5" style={{ color: isPrimary ? 'white' : 'hsl(var(--muted-foreground))' }} />
        </div>
      </div>
    </div>
  );
}
