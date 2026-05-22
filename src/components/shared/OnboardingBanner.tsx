import { useState } from 'react';
import { X, Lightbulb } from 'lucide-react';
import { dismissOnboarding, isOnboardingDismissed } from '@/utils/onboarding';

type OnboardingBannerProps = {
  id: string;
  title: string;
  steps: string[];
};

export function OnboardingBanner({ id, title, steps }: OnboardingBannerProps) {
  const [visible, setVisible] = useState(() => !isOnboardingDismissed(id));

  if (!visible) return null;

  const handleDismiss = () => {
    dismissOnboarding(id);
    setVisible(false);
  };

  return (
    <div className="glass-card border border-primary/20 p-4 mb-5 animate-fade-in relative">
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-3 right-3 btn-ghost p-1"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex gap-3 pr-8">
        <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
          <Lightbulb className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-2">{title}</h3>
          <ol className="space-y-1.5 text-xs text-muted-foreground list-decimal list-inside">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
