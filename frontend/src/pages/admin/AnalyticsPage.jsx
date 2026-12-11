import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { dashboardApi } from '../../services/api';
import { PageSkeleton } from '../../components/Skeletons';
import { ProgressBar } from '../../components/ProgressBar';
import { CATEGORY_LABELS } from '../../utils/formatters';

export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi
      .analytics()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const { departmentProgress, weeklyTrend, taskStatusBreakdown, categoryBreakdown } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Onboarding Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Department completion rates, task velocity, and category bottlenecks.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Weekly Task Velocity</h2>
          <p className="text-xs text-slate-500 mb-4">Assigned vs completed tasks over the last 6 weeks</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="assigned"
                  name="Assigned"
                  stroke="#94a3b8"
                  fill="#f1f5f9"
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#4f46e5"
                  fill="#e0e7ff"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Task Status Breakdown</h2>
          <p className="text-xs text-slate-500 mb-4">Current task counts across the organization</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskStatusBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }} />
                <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={52} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department & Category Breakdowns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Department Progress</h2>
          <div className="space-y-4">
            {departmentProgress.length === 0 ? (
              <p className="text-sm text-slate-500">No department data available.</p>
            ) : (
              departmentProgress.map((d) => (
                <div key={d.department} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-800">
                      {d.department} ({d.employees} employees)
                    </span>
                    <span className="text-xs text-slate-500">
                      {d.completedTasks}/{d.totalTasks} tasks • {d.overdueTasks} overdue
                    </span>
                  </div>
                  <ProgressBar value={d.completionPercentage} size="sm" />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Category Completion</h2>
          <div className="space-y-4">
            {categoryBreakdown.map((c) => (
              <div key={c.category} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-800">
                    {CATEGORY_LABELS[c.category] || c.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {c.completedTasks}/{c.totalTasks} completed
                  </span>
                </div>
                <ProgressBar value={c.completionPercentage} size="sm" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

