import { describe, it, expect, beforeEach } from 'vitest';
import { dismissOnboarding, isOnboardingDismissed } from './onboarding';

describe('onboarding', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('tracks dismissed state', () => {
    expect(isOnboardingDismissed('test')).toBe(false);
    dismissOnboarding('test');
    expect(isOnboardingDismissed('test')).toBe(true);
  });
});
