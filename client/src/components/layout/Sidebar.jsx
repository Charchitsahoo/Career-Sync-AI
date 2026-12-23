import {
  Briefcase,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  ScanSearch,
  Settings,
  SquarePen,
  TrendingUp,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const LINKS = [
  ['/dashboard', 'Overview', LayoutDashboard],
  ['/resumes', 'Resume Analyzer', FileText],
  ['/ats', 'ATS Checker', ScanSearch],
  ['/jobs', 'Job Recommendations', Briefcase],
  ['/skill-gaps', 'Skill Gap Analyzer', TrendingUp],
  ['/applications', 'Application Tracker', ClipboardList],
  ['/settings', 'Settings', Settings],
];
const ADMIN_LINK = ['/admin/jobs', 'Manage Jobs', SquarePen];

const itemClass =
  'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-teal-700';

const linkClass = ({ isActive }) =>
  `${itemClass} ${isActive ? 'bg-teal-50 text-teal-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`;

export default function Sidebar() {
  const { user, logout } = useAuth();
  const links = user.isAdmin ? [...LINKS, ADMIN_LINK] : LINKS;

  return (
    <div className="flex h-full flex-col overflow-y-auto px-3 py-5">
      <Link to="/dashboard" className="px-3 text-lg font-semibold text-teal-700">
        CareerSync AI
      </Link>
      <nav aria-label="Main" className="mt-6 flex-1">
        <ul className="space-y-1">
          {links.map(([to, label, Icon]) => (
            <li key={to}>
              <NavLink to={to} className={linkClass}>
                <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-6 border-t border-slate-200 pt-4">
        <p className="truncate px-3 text-sm font-medium text-slate-900">{user.name}</p>
        <p className="truncate px-3 text-sm text-slate-600">{user.email}</p>
        <button
          type="button"
          onClick={logout}
          className={`${itemClass} mt-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900`}
        >
          <LogOut aria-hidden="true" className="size-4.5 shrink-0" />
          Log out
        </button>
      </div>
    </div>
  );
}
