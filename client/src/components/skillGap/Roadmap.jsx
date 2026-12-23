import { useState } from 'react';
import { updateSkill, updateTask } from '../../api/skillGaps.js';
import useProgress from '../../hooks/useProgress.js';
import Card from '../analysis/Card.jsx';
import ScoreRing from '../ats/ScoreRing.jsx';
import Button from '../Button.jsx';
import ProgressBar from '../ProgressBar.jsx';
import RoadmapSkill from './RoadmapSkill.jsx';
import { LEVEL_LABELS, STAGE_LABELS } from './skillGapLabels.js';

const HOURS_A_WEEK = 7;
const LEVELS = Object.keys(LEVEL_LABELS);

function getStages(skills) {
  return Object.entries(STAGE_LABELS)
    .map(([stage, label]) => {
      const inStage = skills.filter((skill) => skill.stage === stage);
      const tasks = inStage.flatMap((skill) => skill.tasks);
      const done = tasks.filter(({ isDone }) => isDone).length;
      return { stage, label, skills: inStage, done, total: tasks.length };
    })
    .filter(({ total }) => total > 0);
}

// How far each skill has moved from its first level towards the target.
function LevelChart({ skills }) {
  return (
    <ul className="space-y-4">
      {skills.map((skill) => {
        const current = LEVELS.indexOf(skill.currentLevel);
        const target = LEVELS.indexOf(skill.targetLevel);
        return (
          <li key={skill.id} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[1fr_9rem_13rem]">
            <span className="min-w-0 text-sm font-medium break-words text-slate-900">
              {skill.name}
            </span>
            <span aria-hidden="true" className="flex gap-0.5">
              {LEVELS.slice(1).map((level, index) => (
                <span
                  key={level}
                  className={`h-2 flex-1 rounded-full ${index < current ? 'bg-teal-700' : index < target ? 'bg-teal-200' : 'bg-slate-100'}`}
                />
              ))}
            </span>
            <span className="text-sm text-slate-600">
              {LEVEL_LABELS[skill.currentLevel]}, target {LEVEL_LABELS[skill.targetLevel].toLowerCase()}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function Roadmap({ skillGap, onChange }) {
  const { roadmap } = skillGap;
  const { skills, progress, nextTask } = roadmap;
  // Opens where the user stopped last time.
  const [openIds, setOpenIds] = useState(() => new Set(nextTask && [nextTask.skillId]));
  const { pending, error, save } = useProgress(onChange);

  const hours = skills.reduce((sum, skill) => sum + skill.hours, 0);
  const weeks = Math.ceil(hours / HOURS_A_WEEK);
  const stages = getStages(skills);
  const planned = new Set(skills.map(({ name }) => name));
  const notPlanned = skillGap.result.skills.filter(
    ({ skill, status }) => status !== 'matched' && !planned.has(skill),
  );

  function toggle(id) {
    const next = new Set(openIds);
    if (!next.delete(id)) next.add(id);
    setOpenIds(next);
  }

  function continueLearning() {
    setOpenIds(new Set(openIds).add(nextTask.skillId));
    document.getElementById(`skill-${nextTask.skillId}`)?.scrollIntoView({ block: 'start' });
  }

  return (
    <div className="space-y-6">
      <Card title="Your progress">
        <div className="flex flex-col items-center gap-8 sm:flex-row">
          <ScoreRing
            score={progress.percentage}
            unit="%"
            caption="complete"
            label="Roadmap completion"
          />
          <div className="w-full min-w-0 space-y-5">
            <p className="text-slate-700">
              {progress.done} {progress.done === 1 ? 'task' : 'tasks'} completed,{' '}
              {progress.total - progress.done} to go
            </p>
            {stages.map(({ stage, label, done, total }) => (
              <ProgressBar
                key={stage}
                label={label}
                percentage={Math.round((done / total) * 100)}
                detail={`${done} of ${total} tasks`}
              />
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {nextTask ? (
            <>
              <Button onClick={continueLearning}>
                {progress.done > 0 ? 'Continue learning' : 'Start learning'}
              </Button>
              <p className="min-w-0 flex-1 basis-60 text-sm break-words text-slate-700">
                Next: {nextTask.title} ({nextTask.skillName})
              </p>
            </>
          ) : (
            <p className="rounded-md bg-teal-50 px-3 py-2 text-sm text-teal-900">
              You finished every task. Add what you built to your resume, then analyze it again.
            </p>
          )}
        </div>
      </Card>

      <Card title="Your level in each skill">
        <LevelChart skills={skills} />
      </Card>

      <section>
        <h2 className="text-xl font-semibold text-slate-900">Learning roadmap</h2>
        <p className="mt-2 text-slate-600">
          About {hours} hours in total, or {weeks} {weeks === 1 ? 'week' : 'weeks'} at{' '}
          {HOURS_A_WEEK} hours a week. The plan is AI-generated and does not guarantee a job.
        </p>
        {error && (
          <p role="alert" className="sticky top-16 z-10 lg:top-4 mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}

        {stages.map(({ stage, label, skills: inStage }) => (
          <div key={stage} className="mt-8">
            <h3 className="font-semibold text-slate-900">{label} stage</h3>
            <ul className="mt-3 space-y-3">
              {inStage.map((skill) => (
                <RoadmapSkill
                  key={skill.id}
                  skill={skill}
                  isOpen={openIds.has(skill.id)}
                  onToggle={() => toggle(skill.id)}
                  pending={pending}
                  onSkill={(id, field, value) =>
                    save(`${field}-${id}`, value, () =>
                      updateSkill(skillGap.id, id, { [field]: value }),
                    )
                  }
                  onTask={(id, isDone) =>
                    save(id, isDone, () => updateTask(skillGap.id, id, isDone))
                  }
                />
              ))}
            </ul>
          </div>
        ))}

        {notPlanned.length > 0 && (
          <p className="mt-8 text-sm break-words text-slate-600">
            Gaps not covered in this plan: {notPlanned.map(({ skill }) => skill).join(', ')}.
          </p>
        )}
      </section>
    </div>
  );
}
