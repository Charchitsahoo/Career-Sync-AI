import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchApplications } from '../../api/applications.js';
import useApplicationStatus from '../../hooks/useApplicationStatus.js';
import useLoad from '../../hooks/useLoad.js';
import LoadStatus from '../LoadStatus.jsx';
import Skeleton from '../Skeleton.jsx';
import { formatDateTime, formatDay, STATUS_LABELS } from './applicationLabels.js';
import EmptyTracker from './EmptyTracker.jsx';
import SaveError from './SaveError.jsx';
import StatusSelect from './StatusSelect.jsx';

const BOARD_LIMIT = 200;
const load = (signal) => fetchApplications({ limit: BOARD_LIMIT }, signal);

function BoardCard({ application, onMove, onDragStart, onDragEnd }) {
  const { id, title, company, status, appliedOn, interviewAt } = application;

  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', title); // Firefox needs some data
        onDragStart(id);
      }}
      onDragEnd={onDragEnd}
      className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 transition-shadow hover:shadow-sm active:cursor-grabbing"
    >
      <Link
        to={`/applications/${id}`}
        draggable={false}
        className="font-medium break-words text-slate-900 hover:underline"
      >
        {title}
      </Link>
      <p className="text-sm break-words text-slate-600">{company}</p>
      {appliedOn && status !== 'saved' && (
        <p className="mt-2 text-sm text-slate-600">Applied {formatDay(appliedOn)}</p>
      )}
      {interviewAt && (
        <p className="mt-1 text-sm text-slate-600">Interview {formatDateTime(interviewAt)}</p>
      )}
      <div className="mt-3">
        <StatusSelect
          application={application}
          status={status}
          onChange={(next) => onMove(id, next)}
        />
      </div>
    </li>
  );
}

function Column({ status, items, isTarget, onDragOver, onDragLeave, onDrop, children }) {
  return (
    <section
      aria-label={`${STATUS_LABELS[status]}, ${items.length}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`w-64 shrink-0 rounded-lg p-3 transition-colors ${isTarget ? 'bg-teal-100' : 'bg-slate-100'}`}
    >
      <h2 className="flex justify-between text-sm font-semibold text-slate-900">
        {STATUS_LABELS[status]}
        <span className="font-normal text-slate-600 tabular-nums">{items.length}</span>
      </h2>
      <ul className="mt-3 min-h-24 space-y-3">{children}</ul>
    </section>
  );
}

function Board({ initial, total }) {
  const { applications, error, move } = useApplicationStatus(initial);
  const [draggedId, setDraggedId] = useState(null);
  const [target, setTarget] = useState(null);

  function stopDragging() {
    setDraggedId(null);
    setTarget(null);
  }

  function handleDrop(event, status) {
    event.preventDefault();
    const dragged = applications.find(({ id }) => id === draggedId);
    if (dragged && dragged.status !== status) move(draggedId, status);
    stopDragging();
  }

  return (
    <>
      <SaveError message={error} />
      <p className="mb-4 text-sm text-slate-600">
        Drag a card to another column, or change its status on the card.
        {total > initial.length && ` Showing the latest ${initial.length} of ${total}.`}
      </p>
      <div className="-mx-4 flex min-h-96 gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
        {Object.keys(STATUS_LABELS).map((status) => {
          const items = applications.filter((item) => item.status === status);
          return (
            <Column
              key={status}
              status={status}
              items={items}
              isTarget={target === status}
              onDragOver={(event) => {
                if (!draggedId) return; // something else, such as a file
                event.preventDefault();
                setTarget(status);
              }}
              onDragLeave={() => setTarget(null)}
              onDrop={(event) => handleDrop(event, status)}
            >
              {items.map((application) => (
                <BoardCard
                  key={application.id}
                  application={application}
                  onMove={move}
                  onDragStart={setDraggedId}
                  onDragEnd={stopDragging}
                />
              ))}
            </Column>
          );
        })}
      </div>
    </>
  );
}

export default function BoardView() {
  const { data, reload, ...state } = useLoad(load);

  if (state.status === 'loading') {
    return (
      <div className="flex gap-4 overflow-hidden">
        <p role="status" className="sr-only">
          Loading your applications
        </p>
        {Object.keys(STATUS_LABELS).map((status) => (
          <Skeleton key={status} className="h-72 w-64 shrink-0" />
        ))}
      </div>
    );
  }
  if (!data) return <LoadStatus {...state} onRetry={reload} />;
  if (data.total === 0) return <EmptyTracker />;
  return <Board initial={data.applications} total={data.total} />;
}
