import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Users, Eye, Trash2, UserX } from 'lucide-react';
import { employeeApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { ProgressBar } from '../../components/ProgressBar';
import { TableSkeleton } from '../../components/Skeletons';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmModal } from '../../components/ConfirmModal';
import { formatDate } from '../../utils/formatters';

export function EmployeesPage() {
  const toast = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [status, setStatus] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [confirmState, setConfirmState] = useState({ open: false, employee: null, mode: 'deactivate' });
  const [actionLoading, setActionLoading] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeApi.list({
        search: search || undefined,
        department: department !== 'all' ? department : undefined,
        onboardingStatus: status || undefined,
        includeInactive: includeInactive ? 'true' : 'false',
        limit: 50,
      });
      setEmployees(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, department, status, includeInactive, toast]);

  useEffect(() => {
    const timer = setTimeout(loadEmployees, 250);
    return () => clearTimeout(timer);
  }, [loadEmployees]);

  const departments = Array.from(new Set(employees.map((e) => e.department).filter(Boolean)));

  const handleConfirmAction = async () => {
    if (!confirmState.employee) return;
    setActionLoading(true);
    try {
      await employeeApi.remove(confirmState.employee._id, confirmState.mode);
      toast.success(
        confirmState.mode === 'deactivate'
          ? 'Employee deactivated successfully'
          : 'Employee deleted permanently'
      );
      setConfirmState({ open: false, employee: null, mode: 'deactivate' });
      loadEmployees();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Employees</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage employee profiles, onboarding statuses, and checklist progress.
          </p>
        </div>
        <Link
          to="/admin/employees/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Employee
        </Link>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, ID..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">All Departments</option>
          {['Engineering', 'Product', 'Design', 'HR', 'Finance', 'Operations', ...departments]
            .filter((v, idx, arr) => arr.indexOf(v) === idx)
            .map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Onboarding Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-slate-600 px-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Show deactivated accounts
        </label>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : employees.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees match your filters"
          description="Try clearing your search or create a new employee profile."
          action={
            <Link
              to="/admin/employees/new"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Employee
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Employee</th>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Department & Role</th>
                  <th className="px-6 py-3.5">Joining Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 w-44">Progress</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr key={emp._id} className={`hover:bg-slate-50/60 ${!emp.isActive ? 'opacity-60' : ''}`}>
                    <td className="px-6 py-4">
                      <Link
                        to={`/admin/employees/${emp._id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {emp.fullName}
                      </Link>
                      <p className="text-xs text-slate-500">{emp.email}</p>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600">{emp.employeeId}</td>
                    <td className="px-6 py-4">
                      <p className="text-slate-900 font-medium">{emp.department}</p>
                      <p className="text-xs text-slate-500">{emp.jobRole}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{formatDate(emp.joiningDate)}</td>
                    <td className="px-6 py-4">
                      <StatusBadge value={emp.onboardingStatus} />
                    </td>
                    <td className="px-6 py-4">
                      <ProgressBar value={emp.progress?.completionPercentage || 0} size="sm" />
                      <p className="mt-1 text-[11px] text-slate-400">
                        {emp.progress?.completedTasks || 0}/{emp.progress?.totalTasks || 0} tasks
                      </p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/admin/employees/${emp._id}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                          title="View & Edit Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {emp.isActive && (
                          <button
                            onClick={() =>
                              setConfirmState({ open: true, employee: emp, mode: 'deactivate' })
                            }
                            className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                            title="Deactivate Employee"
                          >
                            <UserX className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setConfirmState({ open: true, employee: emp, mode: 'delete' })}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Permanently"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title={
          confirmState.mode === 'deactivate' ? 'Deactivate Employee Account' : 'Delete Employee Permanently'
        }
        message={
          confirmState.mode === 'deactivate'
            ? `Deactivating ${confirmState.employee?.fullName} will revoke portal login access while preserving onboarding records.`
            : `Deleting ${confirmState.employee?.fullName} will permanently remove their profile, tasks, and notifications.`
        }
        confirmLabel={confirmState.mode === 'deactivate' ? 'Deactivate' : 'Delete Permanently'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState({ open: false, employee: null, mode: 'deactivate' })}
        loading={actionLoading}
      />
    </div>
  );
}

