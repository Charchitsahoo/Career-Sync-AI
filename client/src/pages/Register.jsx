import { Link, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'At least 8 characters',
  },
];

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation();

  return (
    <AuthForm
      title="Create your account"
      fields={FIELDS}
      submitLabel="Create account"
      busyLabel="Creating account"
      onSubmit={register}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={state} className="font-medium text-teal-700 underline">
            Log in
          </Link>
        </>
      }
    />
  );
}
