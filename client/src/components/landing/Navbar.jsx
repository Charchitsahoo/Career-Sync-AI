import { Menu, X } from 'lucide-react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ActionLink from './ActionLink.jsx';
import BrandMark from './BrandMark.jsx';
import Collapse from './Collapse.jsx';

export const SECTIONS = [
  ['features', 'Features'],
  ['how-it-works', 'How It Works'],
  ['benefits', 'Benefits'],
  ['faq', 'FAQ'],
];

// The id of the section in the middle of the screen, or null.
function useCurrentSection() {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setCurrent((id) => (isIntersecting ? target.id : id === target.id ? null : id));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const [id] of SECTIONS) observer.observe(document.getElementById(id));
    return () => observer.disconnect();
  }, []);

  return current;
}

function AccountLinks({ isGuest, size }) {
  if (!isGuest) {
    return (
      <ActionLink to="/dashboard" size={size}>
        Go to dashboard
      </ActionLink>
    );
  }
  return (
    <>
      <ActionLink to="/login" kind="quiet" size={size}>
        Log in
      </ActionLink>
      <ActionLink to="/register" size={size}>
        Get Started
      </ActionLink>
    </>
  );
}

export default function Navbar({ isGuest }) {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 16);
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef(null);
  const current = useCurrentSection();

  useMotionValueEvent(scrollY, 'change', (y) => setIsScrolled(y > 16));

  useEffect(() => {
    if (!isOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      menuButton.current.focus();
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isOpen]);

  const isGlass = isScrolled || isOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto max-w-7xl rounded-2xl border transition-[background-color,border-color,box-shadow] duration-500 ${isGlass ? 'border-white/10 bg-ink-900/75 shadow-2xl shadow-black/40 backdrop-blur-xl' : 'border-transparent'}`}
      >
        <div className="flex h-15 items-center justify-between gap-4 px-3 sm:px-5">
          <Link
            to="/"
            onClick={() => window.scrollTo(0, 0)}
            className="flex items-center gap-2.5 rounded-lg text-[1.0625rem] font-semibold tracking-tight text-frost focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
          >
            <BrandMark className="size-7" />
            CareerSync AI
          </Link>

          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={current === id ? 'location' : undefined}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-mint ${current === id ? 'bg-white/10 text-frost' : 'text-mist hover:text-frost'}`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <AccountLinks isGuest={isGuest} size="small" />
          </div>

          <button
            ref={menuButton}
            type="button"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsOpen(!isOpen)}
            className="grid size-10 place-items-center rounded-full text-frost transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-mint lg:hidden"
          >
            {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>

        <Collapse id="mobile-menu" isOpen={isOpen} className="lg:hidden">
          <nav aria-label="Sections" className="border-t border-white/10 px-3 pt-3">
            <ul>
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setIsOpen(false)}
                    className="block rounded-xl px-3 py-3 text-lg font-medium text-frost hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mint"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid auto-cols-fr grid-flow-col gap-3 p-4">
            <AccountLinks isGuest={isGuest} size="small" />
          </div>
        </Collapse>
      </div>
    </header>
  );
}
