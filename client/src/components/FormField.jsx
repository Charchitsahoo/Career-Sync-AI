// `as` can be 'textarea' or 'select'.
export default function FormField({
  label,
  name,
  error,
  hint,
  as: Control = 'input',
  ...inputProps
}) {
  const message = error || hint;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <Control
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${name}-message` : undefined}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2 text-slate-900 focus:outline-2 focus:outline-teal-700 ${error ? 'border-red-600' : 'border-slate-400'}`}
        {...inputProps}
      />
      {message && (
        <p id={`${name}-message`} className={`mt-1.5 text-sm ${error ? 'text-red-700' : 'text-slate-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
