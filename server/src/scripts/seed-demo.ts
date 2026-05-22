/**
 * Realistic demo seed — run: npx tsx src/scripts/seed-demo.ts
 * Clears demo collections and creates recruiter + students + jobs + applications.
 */
import dotenv from 'dotenv';
dotenv.config();

import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { initConfig } from '../config/env';
import User from '../models/user.model';
import Job from '../models/job.model';
import Application from '../models/application.model';
import Notification from '../models/notification.model';
import Interview from '../models/interview.model';
import AuditLog from '../models/auditLog.model';
import { calcAtsScore } from '../utils/application.util';

const DEMO_PASSWORD = 'Demo123!';

async function hash(pw: string) {
  return bcrypt.hash(pw, 10);
}

async function seed() {
  initConfig();
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/hirebridge';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const existingDemoUsers = await User.find({ email: /@hirebridge\.demo$/ }).select('_id');
  const demoUserIds = existingDemoUsers.map((u) => u._id);
  const demoJobs = await Job.find({ recruiterId: { $in: demoUserIds } }).select('_id');
  const demoJobIds = demoJobs.map((j) => j._id);

  await Application.deleteMany({ $or: [{ studentId: { $in: demoUserIds } }, { jobId: { $in: demoJobIds } }] });
  await Interview.deleteMany({ $or: [{ studentId: { $in: demoUserIds } }, { recruiterId: { $in: demoUserIds } }] });
  await Notification.deleteMany({ userId: { $in: demoUserIds } });
  await Job.deleteMany({ _id: { $in: demoJobIds } });
  await AuditLog.deleteMany({ userId: { $in: demoUserIds } });
  await User.deleteMany({ email: /@hirebridge\.demo$/ });

  const pw = await hash(DEMO_PASSWORD);

  const recruiter = await User.create({
    name: 'Alex Morgan',
    email: 'recruiter@hirebridge.demo',
    password: pw,
    role: 'recruiter',
  });

  const students = await User.insertMany([
    {
      name: 'Priya Sharma',
      email: 'priya@hirebridge.demo',
      password: pw,
      role: 'student',
      cgpa: 8.2,
      skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'TypeScript', 'Git'],
      education: 'B.Tech CSE — IIT Delhi',
      experience: '1 year internship at fintech startup',
      resumeText: 'Full-stack developer with React and Node experience.',
      profileScore: 7.4,
      projects: [
        { name: 'Campus Marketplace', description: 'Peer marketplace for students', tech: ['React', 'Node'] },
      ],
    },
    {
      name: 'Rahul Verma',
      email: 'rahul@hirebridge.demo',
      password: pw,
      role: 'student',
      cgpa: 7.6,
      skills: ['Python', 'Django', 'PostgreSQL', 'REST APIs', 'Docker'],
      education: 'B.E. IT — VIT Vellore',
      experience: '6 months backend internship',
      resumeText: 'Backend-focused developer.',
      profileScore: 6.8,
    },
    {
      name: 'Ananya Patel',
      email: 'ananya@hirebridge.demo',
      password: pw,
      role: 'student',
      cgpa: 8.8,
      skills: ['JavaScript', 'React', 'TypeScript', 'Node.js', 'AWS', 'GraphQL'],
      education: 'B.Tech CSE — BITS Pilani',
      experience: '2 internships — product and platform teams',
      resumeText: 'Strong full-stack profile.',
      profileScore: 8.1,
      resumeIntegrity: {
        riskScore: 5,
        warnings: [],
        flags: [],
        checkedAt: new Date(),
      },
    },
    {
      name: 'Karan Mehta',
      email: 'karan@hirebridge.demo',
      password: pw,
      role: 'student',
      cgpa: 6.9,
      skills: ['Java', 'Spring Boot', 'MySQL'],
      education: 'B.Tech — NIT Surat',
      experience: 'Final year student',
      profileScore: 5.5,
    },
  ]);

  const job1 = await Job.create({
    title: 'Full Stack Engineer — Campus 2025',
    description: 'Build customer-facing features with React and Node. Work with product on hiring workflows.',
    company: 'NovaHire Labs',
    location: 'Bangalore (Hybrid)',
    type: 'Full-time',
    salary: '₹12–18 LPA',
    skillsRequired: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'MongoDB'],
    minCGPA: 7,
    positions: 2,
    rounds: [
      { title: 'Technical Screen', description: 'DSA + fundamentals', maxScore: 10 },
      { title: 'System Design', description: 'Architecture discussion', maxScore: 10 },
    ],
    deadline: '2025-08-30',
    recruiterId: recruiter._id,
    status: 'active',
    pipelineCompleted: false,
  });

  const job2 = await Job.create({
    title: 'Backend Engineer Intern',
    description: 'API development and database design for recruitment platform.',
    company: 'NovaHire Labs',
    location: 'Remote',
    type: 'Internship',
    salary: '₹40k/month',
    skillsRequired: ['Node.js', 'MongoDB', 'REST APIs'],
    minCGPA: 6.5,
    positions: 3,
    rounds: [{ title: 'Coding Round', description: 'Live coding', maxScore: 10 }],
    deadline: '2025-07-15',
    recruiterId: recruiter._id,
    status: 'active',
    pipelineCompleted: false,
  });

  const appData: { studentIdx: number; job: typeof job1; stage: string; roundScores?: { round: string; score: number }[] }[] = [
    { studentIdx: 0, job: job1, stage: 'Technical Screen', roundScores: [{ round: 'Technical Screen', score: 8 }] },
    { studentIdx: 1, job: job1, stage: 'Applied' },
    { studentIdx: 2, job: job1, stage: 'System Design', roundScores: [{ round: 'Technical Screen', score: 9 }, { round: 'System Design', score: 8.5 }] },
    { studentIdx: 3, job: job1, stage: 'Rejected' },
    { studentIdx: 0, job: job2, stage: 'Coding Round', roundScores: [{ round: 'Coding Round', score: 7 }] },
    { studentIdx: 2, job: job2, stage: 'Applied' },
  ];

  for (const row of appData) {
    const student = students[row.studentIdx];
    const ats = calcAtsScore(student, row.job);
    const roundTotal = (row.roundScores ?? []).reduce((s, r) => s + r.score, 0);
    const app = await Application.create({
      studentId: student._id,
      jobId: row.job._id,
      atsScore: ats,
      totalScore: parseFloat((ats + roundTotal).toFixed(2)),
      stage: row.stage,
      roundScores: row.roundScores ?? [],
      jobMatchInsights: {
        compatibilityPercent: Math.min(95, Math.round(ats * 10)),
        matchedSkills: (student.skills as string[]).filter((s) =>
          row.job.skillsRequired.map((x) => x.toLowerCase()).includes(s.toLowerCase())
        ),
        missingSkills: row.job.skillsRequired.filter(
          (s) => !(student.skills as string[]).map((x) => x.toLowerCase()).includes(s.toLowerCase())
        ),
        recruiterInsights: 'Solid alignment on core stack; review project depth in interview.',
        candidateStrengths: ['Relevant stack', 'Good academic record'],
        aiSummary: `${student.name} shows ${ats}/10 ATS fit for ${row.job.title}.`,
        generatedAt: new Date(),
      },
    });

    await Notification.create({
      userId: student._id,
      type: 'application_received',
      category: 'application',
      priority: 'normal',
      title: 'Application received',
      message: `Your application for ${row.job.title} was received.`,
      read: row.stage !== 'Applied',
    });
  }

  const priyaApp = await Application.findOne({ studentId: students[0]._id, jobId: job1._id });
  if (priyaApp) {
    await Interview.create({
      applicationId: priyaApp._id,
      jobId: job1._id,
      studentId: students[0]._id,
      recruiterId: recruiter._id,
      interviewerName: 'Alex Morgan',
      slotStart: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      slotEnd: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000),
      meetingLink: 'https://meet.example.com/novahire-screen',
      status: 'scheduled',
    });
  }

  await Notification.create({
    userId: recruiter._id,
    type: 'new_application',
    category: 'application',
    priority: 'normal',
    title: 'New applications',
    message: '6 candidates applied to your open roles.',
    read: false,
  });

  await AuditLog.create({
    userId: recruiter._id,
    userName: recruiter.name,
    userRole: recruiter.role,
    action: 'auth.login',
    entityType: 'user',
    entityId: recruiter._id.toString(),
  });

  console.log('\n--- Demo accounts (password: Demo123!) ---');
  console.log('Recruiter: recruiter@hirebridge.demo');
  console.log('Students: priya@hirebridge.demo, rahul@hirebridge.demo, ananya@hirebridge.demo, karan@hirebridge.demo');
  console.log('Jobs: 2 active | Applications: 6 | Interviews: 1\n');

  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
