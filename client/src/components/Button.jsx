export const buttonClass =
  'inline-block rounded-md bg-teal-700 px-4 py-2 text-center text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60';

export default function Button({ className = '', type = 'button', ...props }) {
  return <button type={type} className={`${buttonClass} ${className}`} {...props} />;
}
