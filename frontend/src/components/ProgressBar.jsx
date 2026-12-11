export function ProgressBar({ value = 0, showLabel = true, size = 'md' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const height = size === 'sm' ? 'h-1.5' : 'h-2.5';
  const barColor =
    clamped === 100 ? 'bg-emerald-500' : clamped >= 50 ? 'bg-indigo-600' : 'bg-amber-500';

  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className={`flex-1 overflow-hidden rounded-full bg-slate-100 ${height}`}>
        <div
          className={`${height} rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-700 tabular-nums w-9 text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
}

