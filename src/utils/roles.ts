const RECRUITER_ROLES = new Set([
  'recruiter',
  'senior_recruiter',
  'hiring_manager',
  'placement_officer',
  'admin',
]);

export function isRecruiterRole(role?: string | null): boolean {
  return Boolean(role && RECRUITER_ROLES.has(role));
}

export function isStudentRole(role?: string | null): boolean {
  return role === 'student';
}

export function recruiterDashboardPath(role?: string | null): string {
  return isRecruiterRole(role) ? '/recruiter/dashboard' : '/student/dashboard';
}
