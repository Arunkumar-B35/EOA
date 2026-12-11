import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, CheckSquare, ArrowRight } from 'lucide-react';
import { taskApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, getEffectiveTaskStatus, CATEGORY_LABELS } from '../../utils/formatters';

export function MyTasksPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taskApi.list({
        status: statusFilter || undefined,
        search: search || undefined,
        limit: 100,
      });
      setTasks(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, toast]);

  useEffect(() => {
    const t = setTimeout(loadTasks, 200);
    return () => clearTimeout(t);
  }, [loadTasks]);

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskApi.updateStatus(taskId, { status });
      toast.success(`Task marked as ${status.replace('_', ' ')}`);
      loadTasks();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Onboarding Tasks</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your assigned onboarding checklist, deadlines, and update your progress.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your tasks..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'All' },
            { value: 'pending', label: 'Pending' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'completed', label: 'Completed' },
            { value: 'overdue', label: 'Overdue' },
          ].map((tab) => (
            <button
              key={tab.label}
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="You have no onboarding tasks matching the current filter."
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const effective = getEffectiveTaskStatus(task);
            return (
              <div
                key={task._id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/employee/tasks/${task._id}`}
                      className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </Link>
                    <StatusBadge value={effective} />
                    <StatusBadge value={task.priority} />
                  </div>
                  {task.description && (
                    <p className="text-sm text-slate-600 line-clamp-2">{task.description}</p>
                  )}
                  <p className="text-xs text-slate-400">
                    {CATEGORY_LABELS[task.category] || task.category} • Due {formatDate(task.dueDate)}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <Link
                    to={`/employee/tasks/${task._id}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

