import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  ListTodo,
  TrendingUp,
  Plus,
  ArrowRight,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { dashboardApi } from '../../services/api';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { ProgressBar } from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeletons';
import { formatDate, formatDateTime } from '../../utils/formatters';

const PIE_COLORS = ['#94a3b8', '#4f46e5', '#10b981'];

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    dashboardApi
      .admin()
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <PageSkeleton />;
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        Failed to load admin dashboard: {error}
      </div>
    );
  }

  const { summary, departmentProgress, statusDistribution, recentEmployees, recentActivities } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">HR Onboarding Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time visibility into new hire progress, checklists, and overdue milestones.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/tasks/new"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Assign Task
          </Link>
          <Link
            to="/admin/employees/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          title="Total Employees"
          value={summary.totalEmployees}
          subtitle="Active profiles"
          icon={Users}
          accent="indigo"
        />
        <StatCard
          title="Onboarding Now"
          value={summary.currentlyOnboarding}
          subtitle="In progress / pending"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Completed"
          value={summary.completedOnboardings}
          subtitle="100% finished"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending Tasks"
          value={summary.pendingTasks + summary.inProgressTasks}
          subtitle={`${summary.completedTasks} completed`}
          icon={ListTodo}
          accent="slate"
        />
        <StatCard
          title="Overdue Tasks"
          value={summary.overdueTasks}
          subtitle="Needs follow-up"
          icon={AlertCircle}
          accent="rose"
        />
        <StatCard
          title="Overall Progress"
          value={`${summary.overallCompletionPercentage}%`}
          subtitle={`${summary.indexedDocuments} AI docs indexed`}
          icon={TrendingUp}
          accent="indigo"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Department Onboarding Progress</h2>
              <p className="text-xs text-slate-500">Completion percentage across departments</p>
            </div>
            <Link
              to="/admin/analytics"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Deep dive <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-72">
            {departmentProgress.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No department data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentProgress} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="department" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} unit="%" />
                  <Tooltip
                    formatter={(val) => [`${val}%`, 'Completion']}
                    contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }}
                  />
                  <Bar dataKey="completionPercentage" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Onboarding Status</h2>
          <p className="text-xs text-slate-500 mb-4">Employee lifecycle breakdown</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {statusDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Employee Progress</h2>
            <Link
              to="/admin/employees"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all employees
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Employee</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 w-44">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                      No employees found. Add your first employee to begin onboarding.
                    </td>
                  </tr>
                ) : (
                  recentEmployees.map((emp) => (
                    <tr key={emp._id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <Link
                          to={`/admin/employees/${emp._id}`}
                          className="font-medium text-slate-900 hover:text-indigo-600"
                        >
                          {emp.fullName}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {emp.jobRole} • Joined {formatDate(emp.joiningDate)}
                        </p>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">{emp.department}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge value={emp.onboardingStatus} />
                      </td>
                      <td className="px-6 py-3.5">
                        <ProgressBar value={emp.progress?.completionPercentage || 0} size="sm" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
            <Activity className="h-4 w-4 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {recentActivities.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">No recent activity logged.</p>
            ) : (
              recentActivities.map((act) => (
                <div key={act._id} className="px-6 py-3.5">
                  <p className="text-sm text-slate-800">{act.description}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {act.actorName} • {formatDateTime(act.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

