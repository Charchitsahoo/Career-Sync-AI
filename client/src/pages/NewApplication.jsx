import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createApplication, trackJob } from '../api/applications.js';
import { fetchJobs } from '../api/jobs.js';
import Card from '../components/analysis/Card.jsx';
import ApplicationForm from '../components/applications/ApplicationForm.jsx';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import useLoad from '../hooks/useLoad.js';

const loadSavedJobs = (signal) => fetchJobs({ saved: 'true', sort: 'newest' }, signal);

function SavedJobPicker({ jobs, onAdded }) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const jobId = new FormData(event.currentTarget).get('jobId');
    setAdding(true);
    setError(null);
    try {
      onAdded(await trackJob(jobId));
    } catch (addError) {
      setError(addError.message);
      setAdding(false);
    }
  }

  return (
    <Card title="Add a saved job" className="mb-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField as="select" label="Saved job" name="jobId" error={error}>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} at {job.company}
            </option>
          ))}
        </FormField>
        <Button type="submit" disabled={adding}>
          {adding ? 'Adding' : 'Add to tracker'}
        </Button>
      </form>
    </Card>
  );
}

export default function NewApplication() {
  const navigate = useNavigate();
  // Optional extra: if it fails to load, the form below still works.
  const { data } = useLoad(loadSavedJobs);

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link to="/applications" className="text-sm font-medium text-teal-700 underline">
        Back to application tracker
      </Link>
      <h1 className="mt-6 mb-8 text-3xl font-bold tracking-tight text-slate-900">
        Add application
      </h1>
      {data?.jobs.length > 0 && (
        <SavedJobPicker
          jobs={data.jobs}
          onAdded={(application) => navigate(`/applications/${application.id}`)}
        />
      )}
      <Card title="Enter the details">
        <ApplicationForm
          submitLabel="Add application"
          onSubmit={async (values) => {
            await createApplication(values);
            navigate('/applications');
          }}
        />
      </Card>
    </main>
  );
}
