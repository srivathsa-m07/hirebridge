import { describe, it, expect } from 'vitest';
import { isRecruiterRole, isStudentRole } from './utils/roles';

/** Routing guards — avoids double-router conflicts with full App mount */
describe('App role routing rules', () => {
  it('sends recruiters to recruiter dashboard path', () => {
    expect(isRecruiterRole('recruiter')).toBe(true);
    expect(isStudentRole('recruiter')).toBe(false);
  });

  it('sends students to student area', () => {
    expect(isStudentRole('student')).toBe(true);
    expect(isRecruiterRole('student')).toBe(false);
  });
});
