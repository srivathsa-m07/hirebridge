import { hasPermission, isRecruiterFamily } from '../types/rbac';

describe('RBAC', () => {
  it('grants recruiter pipeline permissions', () => {
    expect(hasPermission('recruiter', 'pipeline.score')).toBe(true);
    expect(hasPermission('recruiter', 'pipeline.complete')).toBe(true);
  });

  it('restricts pipeline.complete for students', () => {
    expect(hasPermission('student', 'pipeline.complete')).toBe(false);
  });

  it('allows hiring manager to complete pipeline', () => {
    expect(hasPermission('hiring_manager', 'pipeline.complete')).toBe(true);
  });

  it('identifies recruiter family roles', () => {
    expect(isRecruiterFamily('recruiter')).toBe(true);
    expect(isRecruiterFamily('admin')).toBe(true);
    expect(isRecruiterFamily('student')).toBe(false);
  });
});
