const STATUS_STYLES = {
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  indexed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  in_progress: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  processing: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  not_started: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  overdue: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  failed: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  urgent: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  high: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  medium: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  low: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

const LABELS = {
  completed: 'Completed',
  in_progress: 'In Progress',
  pending: 'Pending',
  not_started: 'Not Started',
  overdue: 'Overdue',
  indexed: 'Indexed',
  processing: 'Processing',
  failed: 'Failed',
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function StatusBadge({ value }) {
  const key = (value || 'pending').toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.pending;
  const label = LABELS[key] || value;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}

