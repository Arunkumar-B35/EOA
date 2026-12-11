import { useEffect, useState, useCallback } from 'react';
import { Layers, Plus, Trash2, Play, X } from 'lucide-react';
import { templateApi, employeeApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { TableSkeleton } from '../../components/Skeletons';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { CATEGORY_LABELS } from '../../utils/formatters';

export function TemplatesPage() {
  const toast = useToast();
  const [templates, setTemplates] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const [applyModal, setApplyModal] = useState({ open: false, template: null, employeeId: '' });

  const [form, setForm] = useState({
    name: '',
    description: '',
    department: 'All',
    jobRole: 'General',
    tasks: [
      { title: '', description: '', category: 'documentation', priority: 'medium', relativeDueDays: 5 },
    ],
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tplRes, empRes] = await Promise.all([templateApi.list(), employeeApi.list({ limit: 100 })]);
      setTemplates(tplRes.data || []);
      setEmployees(empRes.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addTaskRow = () => {
    setForm((p) => ({
      ...p,
      tasks: [
        ...p.tasks,
        { title: '', description: '', category: 'other', priority: 'medium', relativeDueDays: 7 },
      ],
    }));
  };

  const updateTaskRow = (idx, field, val) => {
    setForm((p) => ({
      ...p,
      tasks: p.tasks.map((t, i) => (i === idx ? { ...t, [field]: val } : t)),
    }));
  };

  const removeTaskRow = (idx) => {
    if (form.tasks.length <= 1) return;
    setForm((p) => ({ ...p, tasks: p.tasks.filter((_, i) => i !== idx) }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await templateApi.create(form);
      toast.success('Onboarding template created');
      setShowBuilder(false);
      setForm({
        name: '',
        description: '',
        department: 'All',
        jobRole: 'General',
        tasks: [{ title: '', description: '', category: 'documentation', priority: 'medium', relativeDueDays: 5 }],
      });
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await templateApi.remove(id);
      toast.success('Template deleted');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyModal.template || !applyModal.employeeId) return;
    try {
      const res = await templateApi.apply(applyModal.template._id, {
        employeeId: applyModal.employeeId,
      });
      toast.success(res.message);
      setApplyModal({ open: false, template: null, employeeId: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Onboarding Templates</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create reusable task checklists and apply them to new hires in one click.
          </p>
        </div>
        <button
          onClick={() => setShowBuilder((s) => !s)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          {showBuilder ? 'Close Builder' : 'New Template'}
        </button>
      </div>

      {showBuilder && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs space-y-5"
        >
          <h2 className="text-base font-semibold text-slate-900">Create Reusable Template</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              required
              placeholder="Template Name (e.g., Engineering 30-Day)"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              placeholder="Target Department (e.g., Engineering)"
              value={form.department}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              placeholder="Target Role (e.g., Software Engineer)"
              value={form.jobRole}
              onChange={(e) => setForm((p) => ({ ...p, jobRole: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <input
            placeholder="Template description..."
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Checklist Tasks ({form.tasks.length})
              </span>
              <button
                type="button"
                onClick={addTaskRow}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                + Add Task Row
              </button>
            </div>
            {form.tasks.map((t, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-12 items-center"
              >
                <input
                  required
                  placeholder="Task title"
                  value={t.title}
                  onChange={(e) => updateTaskRow(idx, 'title', e.target.value)}
                  className="sm:col-span-5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm"
                />
                <select
                  value={t.category}
                  onChange={(e) => updateTaskRow(idx, 'category', e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="documentation">Documentation</option>
                  <option value="it_setup">IT Setup</option>
                  <option value="compliance">Compliance</option>
                  <option value="training">Training</option>
                  <option value="orientation">Orientation</option>
                  <option value="other">Other</option>
                </select>
                <select
                  value={t.priority}
                  onChange={(e) => updateTaskRow(idx, 'priority', e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <div className="sm:col-span-2 flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={365}
                    value={t.relativeDueDays}
                    onChange={(e) => updateTaskRow(idx, 'relativeDueDays', Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                  />
                  <span className="text-xs text-slate-500">days</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeTaskRow(idx)}
                  className="sm:col-span-1 text-slate-400 hover:text-rose-600 flex justify-center"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Save Template
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <TableSkeleton rows={3} />
      ) : templates.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No onboarding templates yet"
          description="Create reusable onboarding checklists for different departments or roles."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {templates.map((tpl) => (
            <div
              key={tpl._id}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{tpl.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {tpl.department} • {tpl.jobRole} • {tpl.tasks.length} tasks
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(tpl._id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete template"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {tpl.description && (
                  <p className="mt-2 text-sm text-slate-600">{tpl.description}</p>
                )}
                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  {tpl.tasks.slice(0, 4).map((t, i) => (
                    <li key={t._id || i} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-slate-700 truncate">
                        • {t.title} ({CATEGORY_LABELS[t.category] || t.category})
                      </span>
                      <span className="shrink-0 flex items-center gap-1.5">
                        <StatusBadge value={t.priority} />
                        <span className="text-slate-400">+{t.relativeDueDays}d</span>
                      </span>
                    </li>
                  ))}
                  {tpl.tasks.length > 4 && (
                    <li className="text-xs text-slate-400">+{tpl.tasks.length - 4} more tasks</li>
                  )}
                </ul>
              </div>

              <button
                onClick={() =>
                  setApplyModal({
                    open: true,
                    template: tpl,
                    employeeId: employees[0]?._id || '',
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Play className="h-4 w-4" />
                Apply to Employee
              </button>
            </div>
          ))}
        </div>
      )}

      {applyModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={handleApply}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Apply "{applyModal.template?.name}"
            </h3>
            <p className="text-xs text-slate-500">
              Select an employee to assign all {applyModal.template?.tasks.length} checklist tasks.
            </p>
            <select
              required
              value={applyModal.employeeId}
              onChange={(e) => setApplyModal((p) => ({ ...p, employeeId: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">Select employee...</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.fullName} ({emp.employeeId})
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setApplyModal({ open: false, template: null, employeeId: '' })}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Assign Tasks
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

