import Card from './Card.jsx';
import EntryList from './EntryList.jsx';
import PointList from './PointList.jsx';
import ScoreOverview from './ScoreOverview.jsx';
import SkillList from './SkillList.jsx';
import SuggestionList from './SuggestionList.jsx';

export default function AnalysisReport({ analysis }) {
  const { result, truncated } = analysis;

  return (
    <div className="space-y-6">
      {truncated && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          This resume is very long, so only the first part was analysed.
        </p>
      )}

      <ScoreOverview scores={result.scores} summary={result.summary} />

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Strengths">
          <PointList items={result.strengths} kind="strength" emptyText="None identified." />
        </Card>
        <Card title="Weaknesses">
          <PointList items={result.weaknesses} kind="weakness" emptyText="None identified." />
        </Card>
      </div>

      <Card title="Suggested improvements">
        <SuggestionList suggestions={result.suggestions} />
      </Card>

      <Card title="Missing information">
        <PointList
          items={result.missingInformation}
          kind="missing"
          emptyText="Nothing important is missing."
        />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Improve your project descriptions">
          <PointList
            items={result.projectRecommendations}
            kind="advice"
            emptyText="No recommendations."
          />
        </Card>
        <Card title="Improve your experience section">
          <PointList
            items={result.experienceRecommendations}
            kind="advice"
            emptyText="No recommendations."
          />
        </Card>
      </div>

      <Card title="Skills found">
        <div className="space-y-5">
          <SkillList title="Technical" skills={result.technicalSkills} />
          <SkillList title="Soft" skills={result.softSkills} />
          <SkillList title="Certifications" skills={result.certifications} />
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Work experience">
          <EntryList
            emptyText="No work experience found in the resume."
            entries={result.workExperience.map((job) => ({
              heading: job.title,
              meta: [job.organization, job.period],
              body: job.summary,
            }))}
          />
        </Card>
        <Card title="Education">
          <EntryList
            emptyText="No education found in the resume."
            entries={result.education.map((item) => ({
              heading: item.qualification,
              meta: [item.institution, item.period],
            }))}
          />
        </Card>
      </div>

      <Card title="Projects">
        <EntryList
          emptyText="No projects found in the resume."
          entries={result.projects.map((project) => ({
            heading: project.name,
            meta: project.technologies,
            body: project.description,
          }))}
        />
      </Card>
    </div>
  );
}
