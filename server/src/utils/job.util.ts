export function formatPosted(date: Date): string {
  if (!date) return '';
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
  return `${Math.floor(diff / 604800)} weeks ago`;
}

export function normalizeJob(job: any) {
  const plain = job.toObject ? job.toObject() : job;
  return {
    id: plain._id.toString(),
    title: plain.title,
    company: plain.company || 'HireBridge',
    location: plain.location || '',
    type: plain.type || 'Full-time',
    salary: plain.salary || '',
    description: plain.description || '',
    requirements: plain.skillsRequired || [],
    rounds: (plain.rounds || []) as { title: string; description: string; maxScore: number }[],
    deadline: plain.deadline || '',
    minCGPA: plain.minCGPA || 0,
    positions: plain.positions || 1,
    posted: formatPosted(plain.createdAt),
    applicants: 0,
    status: plain.status || 'active',
    pipelineCompleted: plain.pipelineCompleted || false,
  };
}
