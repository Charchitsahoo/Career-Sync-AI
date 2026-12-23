import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6">
      <h1 className="text-3xl font-bold text-slate-900">Page not found</h1>
      <Link to="/" className="mt-4 font-medium text-teal-700 underline">
        Go to the home page
      </Link>
    </main>
  );
}
