import learningResources from '../data/learningResources.js';
import { PRIORITIES, STAGES } from '../models/SkillGap.js';
import getSkillNames from '../utils/skillAliases.js';
import { normalize } from '../utils/textMatch.js';

const MAX_RESOURCES = 3;
const MAX_TOPICS = 6;
const MAX_HOURS = 60;

const toPublicResource = ({ title, provider, url }) => ({ title, provider, url });

// Real search pages, for skills that the resource list does not cover.
function getSearchLinks({ skill, type }) {
  const query = encodeURIComponent(skill);
  const links = [
    {
      title: `Search Coursera for ${skill}`,
      provider: 'Coursera',
      url: `https://www.coursera.org/search?query=${query}`,
    },
  ];
  if (type === 'technical') {
    links.unshift({
      title: `Search freeCodeCamp for ${skill}`,
      provider: 'freeCodeCamp',
      url: `https://www.freecodecamp.org/news/search/?query=${query}`,
    });
  }
  return links;
}

// The AI's picks, with those listed for this skill first. If it picked none of
// those, they are added. Unknown ids are ignored, so every link comes from here.
function pickResources(gap, resourceIds) {
  const names = getSkillNames(gap.skill).map(normalize);
  const teaches = ({ skills }) => skills.some((skill) => names.includes(normalize(skill)));
  const picked = learningResources.filter(({ id }) => resourceIds.includes(id));
  const listed = picked.some(teaches) ? picked.filter(teaches) : learningResources.filter(teaches);
  const chosen = new Set([...listed, ...picked]);

  return chosen.size > 0
    ? [...chosen].slice(0, MAX_RESOURCES).map(toPublicResource)
    : getSearchLinks(gap);
}

// Joins the verified gaps with the AI's plan. Skills the AI added are ignored.
export function buildRoadmapSkills(gaps, reply) {
  const plans = new Map(reply.skills.map((plan) => [normalize(plan.skill), plan]));

  return gaps
    .filter(({ skill }) => plans.has(normalize(skill)))
    .map((gap) => {
      const plan = plans.get(normalize(gap.skill));
      return {
        name: gap.skill,
        stage: plan.stage,
        priority: gap.priority,
        reason: gap.reason,
        startLevel: gap.currentLevel,
        currentLevel: gap.currentLevel,
        targetLevel: gap.targetLevel,
        hours: Math.min(plan.hours, MAX_HOURS),
        resources: pickResources(gap, plan.resourceIds),
        projectDescription: plan.project.description,
        tasks: [...plan.topics.slice(0, MAX_TOPICS), `Project: ${plan.project.title}`].map(
          (title) => ({ title }),
        ),
      };
    })
    .sort(
      (a, b) =>
        STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) ||
        PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority),
    );
}
