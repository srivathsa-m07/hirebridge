import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = loginSchema.extend({
  name: z.string().min(1, 'Name is required'),
  role: z.enum(['student', 'recruiter']),
});

export const jobSchema = z.object({
  title: z.string().min(1, 'Job title is required'),
  description: z.string().optional(),
  location: z.string().optional(),
  salary: z.string().optional(),
  type: z.string().optional(),
  skillsRequired: z.array(z.string()).optional(),
  minCGPA: z.number().min(0, 'Min CGPA must be at least 0').max(10, 'Min CGPA must be at most 10'),
  positions: z.number().min(1, 'Positions must be at least 1'),
  deadline: z.string().optional(),
  rounds: z.array(z.object({ title: z.string().min(1), description: z.string().optional(), maxScore: z.number().min(1) })).min(1),
});

export const scoreRoundSchema = z.object({
  applicationId: z.string().min(1, 'Application ID is required'),
  round: z.string().min(1, 'Round name is required'),
  score: z.number(),
});

export const feedbackSchema = z.object({
  applicationId: z.string().min(1, 'Application ID is required'),
  feedback: z.string().optional(),
});

export const pipelineSchema = z.object({
  jobId: z.string().min(1, 'Job ID is required'),
  finalStage: z.string().min(1, 'Final stage is required'),
});

export const resumeFileSchema = z.object({
  file: z.instanceof(File),
});
