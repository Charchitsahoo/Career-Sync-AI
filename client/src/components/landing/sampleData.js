// Made-up numbers for the product previews. Every preview is labelled as sample
// data. The percentages follow the same rules as the server's scoring files.
const SKILLS = ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Git'];

function createJob(title, place, required, tip) {
  const matching = required.filter((skill) => SKILLS.includes(skill));
  return {
    title,
    place,
    tip,
    matching,
    missing: required.filter((skill) => !SKILLS.includes(skill)),
    score: Math.round((matching.length / required.length) * 100),
  };
}

export const JOBS = [
  createJob(
    'Full-stack developer',
    'Hybrid, full-time',
    ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'REST APIs', 'Git', 'TypeScript'],
    'Convert one of your React projects to TypeScript, then list it under Projects.',
  ),
  createJob(
    'Backend developer',
    'Remote, full-time',
    ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Docker', 'AWS'],
    'Run your booking API in Docker first. Four of the six skills are already covered.',
  ),
  createJob(
    'Frontend developer',
    'On-site, internship',
    ['JavaScript', 'React', 'Git', 'TypeScript', 'Testing'],
    'Add tests to a React project. Testing and TypeScript are the only gaps here.',
  ),
];

export const RESUME = {
  overall: 78,
  summary: 'A clear early-career resume. Projects are strong, but few results have numbers.',
  scores: [
    ['Technical skills', 84],
    ['Experience', 62],
    ['Projects', 81],
    ['Education', 90],
    ['Resume structure', 76],
  ],
  strengths: [
    'Projects name the tools you used.',
    'Skills match your target roles.',
  ],
  weaknesses: ['Few bullets show a result.', 'No links to your code.'],
};

export const ATS = {
  overall: 75,
  scores: [
    ['Keyword match (10 of 14)', 71],
    ['Technical skills match', 75],
    ['Experience relevance', 68],
    ['Education fit', 90],
  ],
  matching: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Git', 'JavaScript'],
  missing: ['Docker', 'AWS'],
};

export const GAP = {
  overall: 58,
  skills: [
    { skill: 'Node.js', status: 'matched' },
    { skill: 'REST APIs', status: 'matched' },
    { skill: 'Git', status: 'matched' },
    { skill: 'Teamwork', status: 'matched' },
    { skill: 'Docker', status: 'missing', priority: 'high' },
    { skill: 'Testing', status: 'missing', priority: 'medium' },
    { skill: 'AWS', status: 'missing', priority: 'low' },
    { skill: 'SQL', status: 'partial', priority: 'medium' },
  ],
};

export const SUGGESTIONS = [
  {
    priority: 'high',
    area: 'Projects',
    action: 'Say how many people used each project and what it changed for them.',
  },
  {
    priority: 'medium',
    area: 'Experience',
    action: 'Start each bullet with what you built, then add the result.',
  },
  {
    priority: 'low',
    area: 'Skills',
    action: 'Group skills by type, so they are easy to scan.',
  },
];

export const PROJECT_ADVICE = [
  'Open each project with the problem it solves.',
  'Link to the code, so a recruiter can look at it.',
];
