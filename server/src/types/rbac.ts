/** Enterprise roles — legacy `recruiter` maps to standard recruiter permissions. */
export type UserRole =
  | 'student'
  | 'recruiter'
  | 'senior_recruiter'
  | 'hiring_manager'
  | 'placement_officer'
  | 'admin';

export type Permission =
  | 'auth.login'
  | 'jobs.manage'
  | 'jobs.view'
  | 'pipeline.view'
  | 'pipeline.score'
  | 'pipeline.process'
  | 'pipeline.complete'
  | 'candidates.notes'
  | 'candidates.search'
  | 'reports.export'
  | 'interviews.manage'
  | 'users.manage'
  | 'audit.view'
  | 'collaboration.participate';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  student: [],
  recruiter: [
    'jobs.view',
    'pipeline.view',
    'pipeline.score',
    'candidates.notes',
    'candidates.search',
    'collaboration.participate',
    'interviews.manage',
    'audit.view',
    'reports.export',
    'pipeline.process',
    'pipeline.complete',
  ],
  senior_recruiter: [
    'jobs.manage',
    'jobs.view',
    'pipeline.view',
    'pipeline.score',
    'pipeline.process',
    'candidates.notes',
    'candidates.search',
    'reports.export',
    'collaboration.participate',
    'interviews.manage',
    'audit.view',
  ],
  hiring_manager: [
    'jobs.view',
    'pipeline.view',
    'pipeline.score',
    'pipeline.process',
    'pipeline.complete',
    'candidates.notes',
    'candidates.search',
    'reports.export',
    'collaboration.participate',
    'interviews.manage',
    'audit.view',
  ],
  placement_officer: ['jobs.view', 'pipeline.view', 'candidates.search', 'reports.export', 'audit.view'],
  admin: [
    'jobs.manage',
    'jobs.view',
    'pipeline.view',
    'pipeline.score',
    'pipeline.process',
    'pipeline.complete',
    'candidates.notes',
    'candidates.search',
    'reports.export',
    'collaboration.participate',
    'interviews.manage',
    'users.manage',
    'audit.view',
  ],
};

export const RECRUITER_FAMILY: UserRole[] = [
  'recruiter',
  'senior_recruiter',
  'hiring_manager',
  'placement_officer',
  'admin',
];

export function hasPermission(role: string, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role as UserRole];
  if (!perms) return false;
  return perms.includes(permission);
}

export function isRecruiterFamily(role: string): boolean {
  return RECRUITER_FAMILY.includes(role as UserRole);
}
