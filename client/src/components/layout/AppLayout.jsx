import { Menu, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';

const iconButtonClass =
  'rounded-md p-2 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700';

// The frame around every page for logged-in users.
export default function AppLayout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const menuRef = useRef(null);

  useEffect(() => {
    menuRef.current?.close();
    // Back and Forward keep the browser's own scroll position.
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div className="lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
        <Link to="/dashboard" className="px-2 font-semibold text-teal-700">
          CareerSync AI
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          className={iconButtonClass}
          onClick={() => menuRef.current.showModal()}
        >
          <Menu aria-hidden="true" className="size-6" />
        </button>
      </header>

      {/* A native dialog keeps focus inside and closes with Escape. */}
      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(event) => event.target === menuRef.current && menuRef.current.close()}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-white backdrop:bg-slate-900/40 lg:hidden"
      >
        <button
          type="button"
          aria-label="Close menu"
          className={`${iconButtonClass} absolute top-3 right-3`}
          onClick={() => menuRef.current.close()}
        >
          <X aria-hidden="true" className="size-5" />
        </button>
        <Sidebar />
      </dialog>

      <Outlet />
    </div>
  );
}
