import { useState } from 'react';
import { Link } from 'react-router-dom';
import FileButton from './FileButton.jsx';
import ResumeText from './ResumeText.jsx';

const linkClass =
  'rounded text-sm font-medium text-teal-700 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50';
const dangerClass = linkClass.replace('text-teal-700', 'text-red-700');

const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function ResumeItem({ resume, activityLabel, disabled, onReplace, onDelete }) {
  const [showText, setShowText] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const name = resume.originalName;

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="font-medium break-all text-slate-900">{name}</p>
          <p className="mt-1 text-sm text-slate-600">
            {resume.fileType.toUpperCase()}, {formatSize(resume.sizeBytes)}, uploaded{' '}
            {formatDate(resume.uploadedAt)}
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm font-medium text-slate-900">
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${activityLabel ? 'animate-pulse bg-amber-500' : 'bg-teal-600'}`}
          />
          {activityLabel || 'Ready'}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-5">
        {confirming ? (
          <>
            <span className="text-sm text-slate-800">Permanently delete this resume, its analyses and its learning roadmaps?</span>
            <button type="button" disabled={disabled} className={dangerClass} onClick={onDelete}>
              Delete
            </button>
            <button
              type="button"
              autoFocus
              disabled={disabled}
              className={linkClass}
              onClick={() => setConfirming(false)}
            >
              Keep
            </button>
          </>
        ) : (
          <>
            <Link
              to={`/resumes/${resume.id}/analysis`}
              aria-label={`Analysis of ${name}`}
              className={linkClass}
            >
              AI analysis
            </Link>
            <button
              type="button"
              aria-expanded={showText}
              aria-label={`${showText ? 'Hide' : 'View'} text of ${name}`}
              className={linkClass}
              onClick={() => setShowText(!showText)}
            >
              {showText ? 'Hide text' : 'View text'}
            </button>
            <FileButton
              aria-label={`Replace ${name}`}
              disabled={disabled}
              className={linkClass}
              onSelect={onReplace}
            >
              Replace
            </FileButton>
            <button
              type="button"
              aria-label={`Delete ${name}`}
              disabled={disabled}
              className={dangerClass}
              onClick={() => setConfirming(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>

      {showText && <ResumeText id={resume.id} />}
    </li>
  );
}
