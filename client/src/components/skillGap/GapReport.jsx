import Card from '../analysis/Card.jsx';
import EntryList from '../analysis/EntryList.jsx';
import PointList from '../analysis/PointList.jsx';
import ScoreRing from '../ats/ScoreRing.jsx';
import ProgressBar from '../ProgressBar.jsx';
import SkillBreakdown from './SkillBreakdown.jsx';
import SkillDetails from './SkillDetails.jsx';

const ORDER = ['high', 'medium', 'low'];

export default function GapReport({ skillGap }) {
  const { result, targetType } = skillGap;
  const { scores } = result;
  const withStatus = (status) =>
    result.skills
      .filter((skill) => skill.status === status)
      .sort((a, b) => ORDER.indexOf(a.priority) - ORDER.indexOf(b.priority));

  return (
    <div className="space-y-6">
      <Card title="Skill compatibility">
        <div className="flex flex-col items-center gap-8 sm:flex-row">
          <ScoreRing
            score={scores.overall}
            unit="%"
            caption="compatible"
            label="Overall skill compatibility"
          />
          <div className="w-full min-w-0 space-y-5">
            <p className="text-slate-700">{result.summary}</p>
            <div className="grid gap-5 md:grid-cols-2">
              {scores.technical !== null && (
                <ProgressBar label="Technical skills" percentage={scores.technical} />
              )}
              {scores.soft !== null && (
                <ProgressBar label="Soft skills" percentage={scores.soft} />
              )}
            </div>
          </div>
        </div>
        <div className="mt-8">
          <SkillBreakdown skills={result.skills} />
        </div>
        <p className="mt-6 text-sm text-slate-600">
          This is an AI-assisted estimate. Partial skills count as half, and more important skills
          count for more.
          {targetType === 'role' &&
            ' The requirements are typical for this role, not from a real job listing.'}
        </p>
      </Card>

      <Card title="Missing skills">
        <SkillDetails skills={withStatus('missing')} emptyText="None missing." />
      </Card>
      <Card title="Partially matched skills">
        <SkillDetails skills={withStatus('partial')} emptyText="No partial matches." />
      </Card>
      <Card title="Matched skills">
        <SkillDetails
          skills={withStatus('matched')}
          emptyText="None confirmed from the resume yet."
        />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Missing qualifications">
          <PointList items={result.missingQualifications} kind="missing" emptyText="None missing." />
        </Card>
        <Card title="Qualifications you have">
          <EntryList
            emptyText="None confirmed from the resume."
            entries={result.matchingQualifications.map(({ qualification, evidence }) => ({
              heading: qualification,
              meta: [],
              body: `Your resume says: “${evidence}”`,
            }))}
          />
        </Card>
      </div>
    </div>
  );
}
