import Card from '../analysis/Card.jsx';
import EntryList from '../analysis/EntryList.jsx';
import PointList from '../analysis/PointList.jsx';
import ScoreBar from '../analysis/ScoreBar.jsx';

export default function MatchReview({ match }) {
  return (
    <>
      <Card title="Why this job matches your profile">
        <p className="text-slate-700">{match.summary}</p>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <ScoreBar label="Skills" score={match.scores.skills} />
          <ScoreBar label="Experience and projects" score={match.scores.experience} />
          <ScoreBar label="Education" score={match.scores.education} />
        </div>
        <p className="mt-6 text-sm text-slate-600">
          This is an AI-generated estimate. It does not predict whether you will be selected.
        </p>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Requirements you match">
          <EntryList
            emptyText="None confirmed from the resume."
            entries={match.matchingRequirements.map(({ requirement, evidence }) => ({
              heading: requirement,
              meta: [],
              body: `Your resume says: “${evidence}”`,
            }))}
          />
        </Card>
        <Card title="Requirements not shown">
          <PointList items={match.missingRequirements} kind="missing" emptyText="None missing." />
        </Card>
      </div>

      <Card title="Your relevant experience">
        <EntryList
          emptyText="No directly relevant experience was found."
          entries={match.relevantExperience.map(({ evidence, relevance }) => ({
            heading: `“${evidence}”`,
            meta: [],
            body: relevance,
          }))}
        />
      </Card>

      <Card title="How to improve your match">
        <PointList items={match.recommendations} kind="advice" emptyText="No recommendations." />
      </Card>
    </>
  );
}
