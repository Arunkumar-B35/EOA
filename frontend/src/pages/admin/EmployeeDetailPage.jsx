import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Layers, Trash2 } from 'lucide-react';
import { employeeApi, taskApi, templateApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { ProgressBar } from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeletons';
import { ConfirmModal } from '../../components/ConfirmModal';
import { formatDate, getEffectiveTaskStatus, CATEGORY_LABELS } from '../../utils/formatters';

export function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    department: '',
    jobRole: '',
    joiningDate: '',
    location: '',
    phone: '',
    onboardingStatus: 'not_started',
  });

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const [empRes, tplRes] = await Promise.all([employeeApi.get(id), templateApi.list()]);
      setData(empRes.data);
      setTemplates(tplRes.data || []);
      const emp = empRes.data.employee;
      setForm({
        fullName: emp.fullName,
        email: emp.email,
        department: emp.department,
        jobRole: emp.jobRole,
        joiningDate: emp.joiningDate ? emp.joiningDate.slice(0, 10) : '',
        location: emp.location || '',
        phone: emp.phone || '',
        onboardingStatus: emp.onboardingStatus,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await employeeApi.update(id, form);
      toast.success('Employee profile updated');
      loadDetail();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleApplyTemplate = async () => {
    if (!selectedTemplateId) return;
    try {
      const res = await templateApi.apply(selectedTemplateId, { employeeId: id });
      toast.success(res.message);
      setSelectedTemplateId('');
      loadDetail();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskApi.updateStatus(taskId, { status: newStatus });
      toast.success('Task status updated');
      loadDetail();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteEmployee = async () => {
    try {
      await employeeApi.remove(id, 'delete');
      toast.success('Employee deleted');
      navigate('/admin/employees');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageSkeleton />;
  if (!data) return null;

  const { employee, progress, tasks } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/employees"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">{employee.fullName}</h1>
              <StatusBadge value={employee.onboardingStatus} />
            </div>
            <p className="text-sm text-slate-500">
              {employee.employeeId} • {employee.department} • {employee.jobRole}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/admin/tasks/new?employeeId=${employee._id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> Assign Task
          </Link>
          <button
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Onboarding Completion</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {progress.completedTasks} of {progress.totalTasks} tasks completed •{' '}
              {progress.overdueTasks} overdue
            </p>
          </div>
          <div className="w-full sm:w-72">
            <ProgressBar value={progress.completionPercentage} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Edit Profile Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Profile Details</h2>
          <div>
            <label className="block text-xs font-medium text-slate-600">Full Name</label>
            <input
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">Department</label>
              <input
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Job Role</label>
              <input
                value={form.jobRole}
                onChange={(e) => setForm((p) => ({ ...p, jobRole: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">Joining Date</label>
              <input
                type="date"
                value={form.joiningDate}
                onChange={(e) => setForm((p) => ({ ...p, joiningDate: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>

          {/* Quick Apply Template */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Layers className="h-3.5 w-3.5 text-indigo-600" /> Apply Onboarding Template
            </label>
            <div className="flex gap-2">
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="">Select template...</option>
                {templates.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.tasks.length})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleApplyTemplate}
                disabled={!selectedTemplateId}
                className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          </div>
        </form>

        {/* Assigned Tasks */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Assigned Onboarding Tasks</h2>
            <span className="text-xs font-medium text-slate-500">{tasks.length} tasks</span>
          </div>
          <div className="divide-y divide-slate-100">
            {tasks.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No tasks assigned yet. Assign a task or apply a template.
              </p>
            ) : (
              tasks.map((task) => {
                const effective = getEffectiveTaskStatus(task);
                return (
                  <div key={task._id} className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                        <StatusBadge value={effective} />
                        <StatusBadge value={task.priority} />
                      </div>
                      {task.description && (
                        <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>
                      )}
                      <p className="text-xs text-slate-400">
                        {CATEGORY_LABELS[task.category] || task.category} • Due{' '}
                        {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Employee"
        message={`Permanently delete ${employee.fullName} and all their onboarding tasks?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteEmployee}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

