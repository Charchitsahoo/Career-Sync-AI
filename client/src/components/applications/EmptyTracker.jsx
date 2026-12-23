import { Link } from 'react-router-dom';
import { buttonClass } from '../Button.jsx';

export default function EmptyTracker() {
  return (
    <section className="rounded-lg bg-slate-100 p-6">
      <h2 className="font-semibold text-slate-900">No applications yet</h2>
      <p className="mt-2 text-slate-700">
        Add a job you saved or found elsewhere, then follow it from saved to offered.
      </p>
      <Link to="/applications/new" className={`${buttonClass} mt-4`}>
        Add application
      </Link>
    </section>
  );
}
