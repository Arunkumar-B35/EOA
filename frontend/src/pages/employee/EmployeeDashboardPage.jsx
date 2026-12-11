import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  ArrowRight,
  FolderOpen,
  Calendar,
} from 'lucide-react';
import { dashboardApi, taskApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { ProgressBar } from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeletons';
import { formatDate, getEffectiveTaskStatus } from '../../utils/formatters';

export function EmployeeDashboardPage() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await dashboardApi.employee();
      setData(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickComplete = async (taskId) => {
    try {
      await taskApi.updateStatus(taskId, { status: 'completed' });
      toast.success('Task marked as completed!');
      loadDashboard();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageSkeleton />;
  if (!data) return null;

  const { employee, progress, overdueTasks, upcomingTasks, recentTasks, authorizedResourcesCount } =
    data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome{employee?.fullName ? `, ${employee.fullName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {employee
              ? `${employee.jobRole} • ${employee.department} • Joined ${formatDate(employee.joiningDate)}`
              : 'Track your onboarding milestones and ask the AI assistant about company policies.'}
          </p>
        </div>
        <Link
          to="/employee/ai-assistant"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Sparkles className="h-4 w-4" />
          Ask AI Assistant
        </Link>
      </div>

      {/* Progress Banner */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Your Onboarding Progress</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {progress.completedTasks} of {progress.totalTasks} assigned tasks completed
            </p>
          </div>
          <div className="w-full sm:w-80">
            <ProgressBar value={progress.completionPercentage} />
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Completed Tasks"
          value={progress.completedTasks}
          subtitle={`Out of ${progress.totalTasks} total`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending & Active"
          value={progress.pendingTasks + progress.inProgressTasks}
          subtitle="Remaining checklist items"
          icon={Clock}
          accent="indigo"
        />
        <StatCard
          title="Overdue Tasks"
          value={progress.overdueTasks}
          subtitle="Requires attention"
          icon={AlertCircle}
          accent="rose"
        />
        <StatCard
          title="Company Resources"
          value={authorizedResourcesCount}
          subtitle="Handbooks & guides available"
          icon={FolderOpen}
          accent="slate"
        />
      </div>

      {/* Upcoming & Overdue + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Your Onboarding Checklist</h2>
            <Link
              to="/employee/tasks"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              View all tasks <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentTasks.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                You have no onboarding tasks assigned yet.
              </p>
            ) : (
              recentTasks.map((task) => {
                const effective = getEffectiveTaskStatus(task);
                return (
                  <div
                    key={task._id}
                    className="px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link
                          to={`/employee/tasks/${task._id}`}
                          className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                        >
                          {task.title}
                        </Link>
                        <StatusBadge value={effective} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" /> Due {formatDate(task.dueDate)}
                      </p>
                    </div>
                    {task.status !== 'completed' ? (
                      <button
                        onClick={() => handleQuickComplete(task._id)}
                        className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        Mark Complete
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-emerald-600">Done</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-4">
          {overdueTasks.length > 0 && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
              <h3 className="text-sm font-semibold text-rose-900">
                {overdueTasks.length} Overdue Task{overdueTasks.length > 1 ? 's' : ''}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-rose-800">
                {overdueTasks.slice(0, 3).map((t) => (
                  <li key={t._id}>
                    • <Link to={`/employee/tasks/${t._id}`} className="underline">{t.title}</Link> (due{' '}
                    {formatDate(t.dueDate)})
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Upcoming Deadlines (7 Days)</h3>
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming deadlines in the next 7 days.</p>
            ) : (
              <ul className="space-y-2.5">
                {upcomingTasks.map((t) => (
                  <li key={t._id} className="flex items-center justify-between text-xs">
                    <Link
                      to={`/employee/tasks/${t._id}`}
                      className="font-medium text-slate-800 hover:text-indigo-600 truncate pr-2"
                    >
                      {t.title}
                    </Link>
                    <span className="text-slate-500 shrink-0">{formatDate(t.dueDate)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 space-y-2">
            <div className="flex items-center gap-2 text-indigo-900 font-semibold text-sm">
              <Sparkles className="h-4 w-4 text-indigo-600" /> Have policy questions?
            </div>
            <p className="text-xs text-indigo-800 leading-relaxed">
              Ask our RAG AI Assistant about leave entitlements, remote work, IT setup, or expense
              reimbursements with verified company handbook citations.
            </p>
            <Link
              to="/employee/ai-assistant"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline pt-1"
            >
              Open AI Assistant <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

