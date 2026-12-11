import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import { taskApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { PageSkeleton } from '../../components/Skeletons';
import { formatDate, getEffectiveTaskStatus, CATEGORY_LABELS } from '../../utils/formatters';

export function TaskDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [task, setTask] = useState(null);
  const [status, setStatus] = useState('pending');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    taskApi
      .get(id)
      .then((res) => {
        setTask(res.data);
        setStatus(res.data.status);
        setNotes(res.data.notes || '');
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [id, toast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await taskApi.updateStatus(id, { status, notes });
      setTask(res.data.task);
      toast.success('Task progress updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;
  if (!task) return null;

  const effective = getEffectiveTaskStatus(task);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/employee/tasks"
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{task.title}</h1>
            <StatusBadge value={effective} />
            <StatusBadge value={task.priority} />
          </div>
          <p className="mt-1 text-xs text-slate-500 flex items-center gap-2">
            <span>{CATEGORY_LABELS[task.category] || task.category}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Due {formatDate(task.dueDate)}
            </span>
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Task Instructions
          </h2>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {task.description || 'No additional description provided.'}
          </p>
        </div>

        <form onSubmit={handleSave} className="border-t border-slate-100 pt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Completion Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1.5 w-full sm:w-64 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Notes / Comments</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any completion notes or questions for HR..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {saving ? 'Updating...' : 'Save Progress'}
          </button>
        </form>
      </div>
    </div>
  );
}

