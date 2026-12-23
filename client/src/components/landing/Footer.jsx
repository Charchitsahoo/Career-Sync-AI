import { Link } from 'react-router-dom';
import BrandMark from './BrandMark.jsx';
import { SECTIONS } from './Navbar.jsx';

const GITHUB_URL = 'https://github.com/Charchitsahoo/Career-Sync-AI';

const linkClass =
  'rounded text-mist transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint';

function Column({ title, children }) {
  return (
    <div>
      <h2 className="font-semibold text-frost">{title}</h2>
      <ul className="mt-4 space-y-3">{children}</ul>
    </div>
  );
}

export default function Footer({ isGuest }) {
  const accountLinks = isGuest
    ? [
        ['/register', 'Create account'],
        ['/login', 'Log in'],
      ]
    : [['/dashboard', 'Dashboard']];

  return (
    <footer className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8">
      <div className="grid gap-12 sm:grid-cols-[1fr_auto] lg:gap-24">
        <div>
          <p className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-frost">
            <BrandMark />
            CareerSync AI
          </p>
          <p className="mt-4 max-w-sm leading-relaxed text-mist">
            Know how your resume reads, which jobs fit and what to learn next.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-3">
          <Column title="Explore">
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Product">
            <li>
              <a href="#product" className={linkClass}>
                Product tour
              </a>
            </li>
            {accountLinks.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </Column>
          <Column title="Follow">
            <li>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </Column>
        </nav>
      </div>
      <div className="mt-14 flex flex-wrap justify-between gap-x-10 gap-y-3 border-t border-white/10 pt-6 text-sm text-mist">
        <p>&copy; {new Date().getFullYear()} CareerSync AI</p>
        <p>Scores are AI-generated estimates and do not guarantee an interview or a job.</p>
      </div>
    </footer>
  );
}
