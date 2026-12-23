import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

export default function Login() {
  const { login, error } = useAuth(); // error: why the last session ended
  const { state } = useLocation();

  return (
    <AuthForm
      title="Log in"
      notice={error}
      fields={FIELDS}
      submitLabel="Log in"
      busyLabel="Logging in"
      onSubmit={login}
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={state} className="font-medium text-teal-700 underline">
            Create an account
          </Link>
        </>
      }
    />
  );
}
