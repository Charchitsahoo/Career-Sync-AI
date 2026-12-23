import Button from './Button.jsx';

// What to show while a page's data is loading or has failed to load.
export default function LoadStatus({ status, error, onRetry, loadingText }) {
  if (status === 'loading') {
    return (
      <p role="status" className="py-6 text-slate-600">
        {loadingText}
      </p>
    );
  }
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 py-6">
      <p className="text-red-700">{error}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
