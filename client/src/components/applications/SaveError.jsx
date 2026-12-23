// Stays in view, because the change may be far down the page.
export default function SaveError({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="sticky top-16 z-10 mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800 lg:top-4"
    >
      {message}
    </p>
  );
}
