import {
  Briefcase,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ScanSearch,
  TrendingUp,
} from 'lucide-react';

const SCREENS = {
  overview: LayoutDashboard,
  resume: FileText,
  ats: ScanSearch,
  jobs: Briefcase,
  gaps: TrendingUp,
  tracker: ClipboardList,
};

// The app's own light interface inside a glass frame.
export default function PreviewWindow({ screen, title, children, className = '' }) {
  return (
    <div
      className={`rounded-[1.4rem] border border-white/15 bg-white/8 p-2 shadow-[0_50px_120px_-30px_rgb(0_0_0/0.9),0_0_90px_-30px_rgb(110_243_214/0.35)] backdrop-blur-md ${className}`}
    >
      <div className="flex overflow-hidden rounded-2xl bg-white font-sans text-slate-900 [color-scheme:light]">
        <div
          aria-hidden="true"
          className="hidden w-14 shrink-0 flex-col items-center gap-1.5 border-r border-slate-200 bg-slate-50/70 py-4 sm:flex"
        >
          {Object.entries(SCREENS).map(([name, Icon]) => (
            <span
              key={name}
              className={`grid size-9 place-items-center rounded-md transition-colors duration-500 ${name === screen ? 'bg-teal-100 text-teal-900' : 'text-slate-500'}`}
            >
              <Icon className="size-4.5" />
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3 sm:px-5">
            <p className="truncate text-sm font-semibold">{title}</p>
            <p className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Sample data
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
