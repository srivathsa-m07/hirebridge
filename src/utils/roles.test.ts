import { describe, it, expect } from 'vitest';
import { isRecruiterRole, isStudentRole, recruiterDashboardPath } from './roles';

describe('roles', () => {
  it('detects recruiter family', () => {
    expect(isRecruiterRole('recruiter')).toBe(true);
    expect(isRecruiterRole('hiring_manager')).toBe(true);
    expect(isRecruiterRole('student')).toBe(false);
  });

  it('routes students and recruiters correctly', () => {
    expect(recruiterDashboardPath('student')).toBe('/student/dashboard');
    expect(recruiterDashboardPath('recruiter')).toBe('/recruiter/dashboard');
  });

  it('identifies student role', () => {
    expect(isStudentRole('student')).toBe(true);
    expect(isStudentRole('admin')).toBe(false);
  });
});
