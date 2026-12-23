import Card from '../analysis/Card.jsx';
import EntryList from '../analysis/EntryList.jsx';
import PointList from '../analysis/PointList.jsx';
import ScoreBar from '../analysis/ScoreBar.jsx';
import getScoreBand from '../analysis/scoreBand.js';
import MatchBadges from './MatchBadges.jsx';
import ScoreRing from './ScoreRing.jsx';

function ScoreSummary({ result }) {
  const { scores, keywordCounts, summary } = result;

  return (
    <section aria-labelledby="ats-score" className="rounded-lg border border-slate-200 p-6">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 id="ats-score" className="font-semibold text-slate-900">
            ATS compatibility estimate
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <ScoreRing score={scores.overall} label="ATS compatibility estimate" />
            <p className="text-lg font-medium text-teal-800">{getScoreBand(scores.overall)}</p>
          </div>
        </div>
        <div className="space-y-5">
          <ScoreBar
            label={`Keyword match (${keywordCounts.matched} of ${keywordCounts.total})`}
            score={scores.keywords}
          />
          {scores.technicalSkills !== null && (
            <ScoreBar label="Technical skills match" score={scores.technicalSkills} />
          )}
          <ScoreBar label="Experience relevance" score={scores.experience} />
          <ScoreBar label="Education fit" score={scores.education} />
        </div>
      </div>
      <p className="mt-6 text-slate-700">{summary}</p>
      <p className="mt-4 text-sm text-slate-600">
        This is an AI-generated estimate. It is not a score from any employer&apos;s ATS, and it does
        not guarantee selection.
      </p>
    </section>
  );
}

function Recommendations({ result }) {
  const groups = [
    {
      title: "Use the job's wording",
      note: 'Your resume already shows these, but in different words.',
      entries: result.keywordsToAdd.map(({ keyword, evidence }) => ({
        heading: keyword,
        meta: [],
        body: `Your resume says: “${evidence}”`,
      })),
    },
    {
      title: 'Skills to highlight',
      entries: result.skillsToHighlight.map(({ skill, advice }) => ({
        heading: skill,
        meta: [],
        body: advice,
      })),
    },
    {
      title: 'Sections to improve',
      entries: result.sectionImprovements.map(({ section, action }) => ({
        heading: section,
        meta: [],
        body: action,
      })),
    },
  ].filter(({ entries }) => entries.length > 0);

  return (
    <Card title="How to improve your match">
      <div className="space-y-8">
        {groups.map(({ title, note, entries }) => (
          <div key={title}>
            <h3 className="text-sm font-medium text-slate-700">{title}</h3>
            {note && <p className="mt-1 text-sm text-slate-600">{note}</p>}
            <div className="mt-3">
              <EntryList entries={entries} />
            </div>
          </div>
        ))}
        <div>
          <h3 className="mb-3 text-sm font-medium text-slate-700">Project descriptions</h3>
          <PointList
            items={result.projectSuggestions}
            kind="advice"
            emptyText="No recommendations."
          />
        </div>
        <div>
          <h3 className="mb-3 text-sm font-medium text-slate-700">Alignment with this job</h3>
          <PointList
            items={result.alignmentSuggestions}
            kind="advice"
            emptyText="No recommendations."
          />
        </div>
      </div>
    </Card>
  );
}

export default function AtsReportView({ report }) {
  const { result } = report;

  return (
    <div className="space-y-6">
      <ScoreSummary result={result} />

      <Card title="Skills and keywords">
        <div className="grid gap-6 md:grid-cols-2">
          <MatchBadges
            title="Matching technical skills"
            items={result.matchingSkills}
            kind="matching"
            emptyText="None found."
          />
          <MatchBadges
            title="Missing technical skills"
            items={result.missingSkills}
            kind="missing"
            emptyText="None missing."
          />
          <MatchBadges
            title="Other matching keywords"
            items={result.matchingKeywords}
            kind="matching"
            emptyText="None found."
          />
          <MatchBadges
            title="Other missing keywords"
            items={result.missingKeywords}
            kind="missing"
            emptyText="None missing."
          />
        </div>
        <p className="mt-6 text-sm text-slate-600">
          Only add a missing item if you genuinely have that skill or experience.
        </p>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Strengths">
          <PointList items={result.strengths} kind="strength" emptyText="None identified." />
        </Card>
        <Card title="Weaknesses">
          <PointList items={result.weaknesses} kind="weakness" emptyText="None identified." />
        </Card>
      </div>

      <Recommendations result={result} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Qualifications you meet">
          <EntryList
            emptyText="None confirmed from the resume."
            entries={result.matchingQualifications.map(({ requirement, evidence }) => ({
              heading: requirement,
              meta: [],
              body: `Your resume says: “${evidence}”`,
            }))}
          />
        </Card>
        <Card title="Qualifications not shown">
          <PointList
            items={result.missingQualifications}
            kind="missing"
            emptyText="None missing."
          />
        </Card>
      </div>

      <Card title="Relevant experience">
        <EntryList
          emptyText="No directly relevant experience was found."
          entries={result.relevantExperience.map(({ evidence, relevance }) => ({
            heading: `“${evidence}”`,
            meta: [],
            body: relevance,
          }))}
        />
      </Card>

      <Card title="Job requirements your resume does not meet">
        <PointList items={result.unmetRequirements} kind="missing" emptyText="None identified." />
      </Card>

      <details className="rounded-lg border border-slate-200 p-6">
        <summary className="cursor-pointer font-semibold text-slate-900">Job description</summary>
        <p className="mt-4 text-sm break-words whitespace-pre-wrap text-slate-700">
          {report.jobDescription}
        </p>
      </details>
    </div>
  );
}
