const prefix = 'hirebridge_onboarding_';

export function isOnboardingDismissed(key: string): boolean {
  try {
    return localStorage.getItem(`${prefix}${key}`) === '1';
  } catch {
    return false;
  }
}

export function dismissOnboarding(key: string): void {
  try {
    localStorage.setItem(`${prefix}${key}`, '1');
  } catch {
    /* ignore */
  }
}
