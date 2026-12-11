import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { employeeApi, templateApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export function AddEmployeePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [templates, setTemplates] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: 'Welcome123!',
    employeeId: '',
    department: 'Engineering',
    jobRole: '',
    joiningDate: new Date().toISOString().slice(0, 10),
    location: '',
    phone: '',
    templateId: '',
  });

  useEffect(() => {
    templateApi
      .list()
      .then((res) => setTemplates(res.data || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        templateId: form.templateId || undefined,
      };
      const res = await employeeApi.create(payload);
      toast.success(`Employee ${res.data.employee.fullName} created successfully`);
      navigate(`/admin/employees/${res.data.employee._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/employees"
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Add New Employee</h1>
          <p className="text-sm text-slate-500">
            Provision an employee account and optionally assign an onboarding checklist template.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name *</label>
            <input
              name="fullName"
              required
              value={form.fullName}
              onChange={handleChange}
              placeholder="Alex Morgan"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Work Email *</label>
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="alex.morgan@company.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Employee ID *</label>
            <input
              name="employeeId"
              required
              value={form.employeeId}
              onChange={handleChange}
              placeholder="EMP-1005"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Initial Password *</label>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Department *</label>
            <input
              name="department"
              required
              value={form.department}
              onChange={handleChange}
              placeholder="Engineering"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Job Role *</label>
            <input
              name="jobRole"
              required
              value={form.jobRole}
              onChange={handleChange}
              placeholder="Software Engineer"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Joining Date *</label>
            <input
              name="joiningDate"
              type="date"
              required
              value={form.joiningDate}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="Remote / New York, NY"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Assign Onboarding Template (Optional)
          </label>
          <select
            name="templateId"
            value={form.templateId}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">None (Assign tasks manually later)</option>
            {templates.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.tasks.length} tasks)
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Link
            to="/admin/employees"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating...' : 'Create Employee'}
          </button>
        </div>
      </form>
    </div>
  );
}

