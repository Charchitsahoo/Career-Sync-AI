import useResumes from '../hooks/useResumes.js';
import Button, { buttonClass } from './Button.jsx';
import FileButton from './FileButton.jsx';
import ResumeItem from './ResumeItem.jsx';

const NOTICE_STYLES = {
  success: 'bg-teal-50 text-teal-900',
  error: 'bg-red-50 text-red-800',
};

export default function ResumeSection() {
  const { status, resumes, error, activity, notice, upload, replace, remove, retry } = useResumes();
  const uploadLabel = activity?.id === 'new' ? activity.label : null;

  return (
    <section aria-labelledby="resumes-heading" className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="resumes-heading" className="text-lg font-semibold text-slate-900">
            Your resumes
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            PDF or DOCX, up to 5 MB. Only you can see them.
          </p>
        </div>
        <FileButton
          className={buttonClass}
          disabled={Boolean(activity) || status !== 'ready'}
          onSelect={upload}
        >
          {uploadLabel || 'Upload resume'}
        </FileButton>
      </div>

      <p role="status" className="sr-only">
        {activity?.label}
      </p>
      {notice && (
        <p
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={`mt-4 rounded-md px-3 py-2 text-sm break-words ${NOTICE_STYLES[notice.tone]}`}
        >
          {notice.message}
        </p>
      )}

      <div className="mt-4 border-y border-slate-200">
        {status === 'loading' && <p className="py-6 text-slate-600">Loading your resumes</p>}

        {status === 'error' && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-4 py-6">
            <p className="text-red-700">{error}</p>
            <Button onClick={retry}>Try again</Button>
          </div>
        )}

        {status === 'ready' && resumes.length === 0 && (
          <p className="py-6 text-slate-600">
            No resumes yet. Upload one and its text will be extracted automatically.
          </p>
        )}

        {resumes.length > 0 && (
          <ul className="divide-y divide-slate-200">
            {resumes.map((resume) => (
              <ResumeItem
                // A replaced resume gets a fresh row, so old text is never shown.
                key={`${resume.id}-${resume.uploadedAt}`}
                resume={resume}
                activityLabel={activity?.id === resume.id ? activity.label : null}
                disabled={Boolean(activity)}
                onReplace={(file) => replace(resume.id, file)}
                onDelete={() => remove(resume.id, resume.originalName)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
