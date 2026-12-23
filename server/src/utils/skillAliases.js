// Different spellings of the same skill. Only true equivalents belong here,
// never related skills such as MySQL and PostgreSQL.
const GROUPS = [
  ['JavaScript', 'JS'],
  ['TypeScript', 'TS'],
  ['Node.js', 'NodeJS', 'Node'],
  ['React', 'React.js', 'ReactJS'],
  ['Vue', 'Vue.js', 'VueJS'],
  ['Angular', 'AngularJS', 'Angular.js'],
  ['Next.js', 'NextJS'],
  ['Express', 'Express.js', 'ExpressJS'],
  ['MongoDB', 'Mongo'],
  ['PostgreSQL', 'Postgres'],
  ['Kubernetes', 'K8s'],
  ['AWS', 'Amazon Web Services'],
  ['GCP', 'Google Cloud', 'Google Cloud Platform'],
  ['Azure', 'Microsoft Azure'],
  ['Go', 'Golang'],
  ['C#', 'C Sharp'],
  ['HTML', 'HTML5'],
  ['CSS', 'CSS3'],
  ['Tailwind CSS', 'Tailwind', 'TailwindCSS'],
  ['REST API', 'REST APIs', 'RESTful API', 'RESTful APIs'],
  ['CI/CD', 'CI-CD', 'CICD'],
  ['Machine learning', 'ML'],
  ['Scikit-learn', 'sklearn'],
  ['Microsoft Excel', 'Excel', 'MS Excel'],
  ['Problem solving', 'Problem-solving'],
];

const aliases = new Map();
for (const group of GROUPS) {
  for (const name of group) aliases.set(name.toLowerCase(), group);
}

export default function getSkillNames(skill) {
  return [skill, ...(aliases.get(skill.toLowerCase()) ?? [])];
}
