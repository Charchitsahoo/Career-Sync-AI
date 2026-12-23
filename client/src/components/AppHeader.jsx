import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';

const navClass = ({ isActive }) =>
  `text-sm font-medium ${isActive ? 'text-slate-900 underline decoration-2 underline-offset-8' : 'text-slate-600 hover:text-slate-900'}`;

export default function AppHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-slate-200">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
        <Link to="/dashboard" className="font-semibold text-teal-700">
          CareerSync AI
        </Link>
        <nav aria-label="Main" className="order-last flex w-full flex-wrap gap-x-6 gap-y-3 sm:order-none sm:w-auto">
          <NavLink to="/dashboard" className={navClass}>
            Resumes
          </NavLink>
          <NavLink to="/ats" className={navClass}>
            ATS checker
          </NavLink>
          <NavLink to="/jobs" className={navClass}>
            Jobs
          </NavLink>
          <NavLink to="/skill-gaps" className={navClass}>
            Skill gaps
          </NavLink>
          {user.isAdmin && (
            <NavLink to="/admin/jobs" className={navClass}>
              Manage jobs
            </NavLink>
          )}
        </nav>
        <Button className="ml-auto" onClick={logout}>
          Log out
        </Button>
      </div>
    </header>
  );
}
