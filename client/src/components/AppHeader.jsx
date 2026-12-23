import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';

export default function AppHeader() {
  const { logout } = useAuth();

  return (
    <header className="border-b border-slate-200">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link to="/dashboard" className="font-semibold text-teal-700">
          CareerSync AI
        </Link>
        <Button onClick={logout}>Log out</Button>
      </div>
    </header>
  );
}
