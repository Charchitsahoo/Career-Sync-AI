import { Link } from 'react-router-dom';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint active:scale-[0.98]';

const KINDS = {
  primary:
    'bg-mint text-ink-950 shadow-[0_0_40px_-8px_rgb(110_243_214/0.6)] hover:bg-white hover:shadow-[0_0_56px_-6px_rgb(143_208_255/0.75)]',
  quiet: 'border border-white/15 bg-white/5 text-frost hover:border-white/35 hover:bg-white/10',
};

const SIZES = { small: 'px-4 py-2 text-sm', large: 'px-7 py-3.5 text-base' };

// `to` is a page of the app, `href` a place on this page.
export default function ActionLink({ to, href, kind = 'primary', size = 'large', ...props }) {
  const className = `${BASE} ${KINDS[kind]} ${SIZES[size]}`;
  return to ? (
    <Link to={to} className={className} {...props} />
  ) : (
    <a href={href} className={className} {...props} />
  );
}
