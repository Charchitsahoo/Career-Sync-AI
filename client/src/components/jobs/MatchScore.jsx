export default function MatchScore({ match }) {
  return (
    <div className="w-32 shrink-0">
      <p className="text-2xl font-bold text-slate-900">
        {match.score}%{' '}
        <span className="text-sm font-normal text-slate-600">match</span>
      </p>
      <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-teal-100">
        <div className="h-full rounded-full bg-teal-700" style={{ width: `${match.score}%` }} />
      </div>
      <p className="mt-1 text-xs text-slate-600">
        {match.type === 'reviewed' ? 'AI-reviewed' : 'Based on skills only'}
      </p>
    </div>
  );
}
