import { computeProfileStrength, calcProfileStrengthLabel } from '../utils/profileStrength.util';

describe('profileStrength', () => {
  it('scores a well-rounded profile higher', () => {
    const strong = computeProfileStrength({
      cgpa: 8.5,
      skills: ['JavaScript', 'React', 'Node', 'MongoDB', 'TypeScript', 'Git', 'Docker', 'AWS'],
      projects: [
        { name: 'A', description: 'Built API', tech: ['Node'] },
        { name: 'B', description: 'Web app', tech: ['React'] },
      ],
      resumeText: 'x'.repeat(600),
      education: 'B.Tech CS',
      experience: '2 years internship',
      certifications: ['AWS'],
      github: 'https://github.com/u',
    });
    const weak = computeProfileStrength({ skills: [], projects: [], resumeText: '' });
    expect(strong.profileStrengthScore).toBeGreaterThan(weak.profileStrengthScore);
  });

  it('returns strength label buckets', () => {
    expect(['strong', 'moderate', 'weak']).toContain(
      calcProfileStrengthLabel({ skills: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], projects: [{ name: 'p', description: 'd', tech: ['t'] }], resumeText: 'x'.repeat(400), cgpa: 8 })
    );
  });
});
