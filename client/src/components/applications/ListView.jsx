import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchApplications } from '../../api/applications.js';
import useApplicationStatus from '../../hooks/useApplicationStatus.js';
import useLoad from '../../hooks/useLoad.js';
import Button from '../Button.jsx';
import FormField from '../FormField.jsx';
import LoadStatus from '../LoadStatus.jsx';
import Pagination from '../Pagination.jsx';
import Skeleton from '../Skeleton.jsx';
import { formatDateTime, formatDay, STATUS_LABELS } from './applicationLabels.js';
import EmptyTracker from './EmptyTracker.jsx';
import SaveError from './SaveError.jsx';
import StatusSelect from './StatusSelect.jsx';

const NO_FILTERS = { search: '', status: '', sort: 'updated', page: 1 };
const headClass = 'px-4 py-3 text-left font-medium text-slate-600';

function ApplicationTable({ initial }) {
  const { applications, error, move } = useApplicationStatus(initial);

  return (
    <>
      <SaveError message={error} />
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={headClass}>Job</th>
              <th className={`${headClass} hidden lg:table-cell`}>Location</th>
              <th className={`${headClass} hidden sm:table-cell`}>Applied</th>
              <th className={`${headClass} hidden md:table-cell`}>Interview</th>
              <th className={`${headClass} w-36`}>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {applications.map((application) => (
              <tr key={application.id}>
                <td className="px-4 py-3">
                  <Link
                    to={`/applications/${application.id}`}
                    className="font-medium break-words text-teal-700 underline"
                  >
                    {application.title}
                  </Link>
                  <span className="block break-words text-slate-600">{application.company}</span>
                </td>
                <td className="hidden px-4 py-3 break-words text-slate-700 lg:table-cell">
                  {application.location || 'Not set'}
                </td>
                <td className="hidden px-4 py-3 text-slate-700 sm:table-cell">
                  {application.appliedOn ? formatDay(application.appliedOn) : 'Not yet'}
                </td>
                <td className="hidden px-4 py-3 text-slate-700 md:table-cell">
                  {application.interviewAt ? formatDateTime(application.interviewAt) : 'Not set'}
                </td>
                <td className="px-4 py-3">
                  <StatusSelect
                    application={application}
                    status={application.status}
                    onChange={(status) => move(application.id, status)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function ListView() {
  const [query, setQuery] = useState(NO_FILTERS);
  const load = useCallback(async (signal) => ({ query, ...(await fetchApplications(query, signal)) }), [query]);
  const { data, reload, ...state } = useLoad(load);
  const isFiltered = Boolean(query.search || query.status);

  const update = (changes) => setQuery({ ...query, page: 1, ...changes });

  function handleSearch(event) {
    event.preventDefault();
    update({ search: new FormData(event.currentTarget).get('search').trim() });
  }

  if (data?.total === 0 && !isFiltered && !data.query.search && !data.query.status) {
    return <EmptyTracker />;
  }

  return (
    <>
      <form
        role="search"
        onSubmit={handleSearch}
        className="mb-6 grid items-end gap-4 sm:grid-cols-[1fr_10rem_11rem_auto]"
      >
        <FormField
          key={query.search}
          label="Title, company or place"
          name="search"
          type="search"
          maxLength={100}
          defaultValue={query.search}
        />
        <FormField
          as="select"
          label="Status"
          name="status"
          value={query.status}
          onChange={(event) => update({ status: event.target.value })}
        >
          <option value="">Any status</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FormField>
        <FormField
          as="select"
          label="Sort by"
          name="sort"
          value={query.sort}
          onChange={(event) => update({ sort: event.target.value })}
        >
          <option value="updated">Last updated</option>
          <option value="applied">Date applied</option>
          <option value="company">Company</option>
        </FormField>
        <Button type="submit" className="mb-0.5">
          Search
        </Button>
      </form>

      {state.status === 'loading' && <Skeleton className="h-72" />}
      {state.status === 'error' && <LoadStatus {...state} onRetry={reload} />}
      {data && (
        <>
          <p role="status" className="mb-3 text-sm text-slate-600">
            {data.total} {data.total === 1 ? 'application' : 'applications'}
            {isFiltered && (
              <button
                type="button"
                onClick={() => setQuery(NO_FILTERS)}
                className="ml-4 font-medium text-teal-700 underline"
              >
                Clear filters
              </button>
            )}
          </p>
          {data.total > 0 ? (
            // The key starts a fresh table for each page of results.
            <ApplicationTable key={JSON.stringify(data.query)} initial={data.applications} />
          ) : (
            <p className="rounded-lg border border-slate-200 p-6 text-slate-700">
              No applications match these filters.
            </p>
          )}
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(page) => update({ page })}
          />
        </>
      )}
    </>
  );
}
