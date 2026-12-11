import { useEffect, useState, useCallback } from 'react';
import { FolderOpen, Upload, Download, Trash2, FileText } from 'lucide-react';
import { resourceApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { TableSkeleton } from '../../components/Skeletons';
import { EmptyState } from '../../components/EmptyState';
import { CATEGORY_LABELS, formatDate, formatFileSize } from '../../utils/formatters';

export function ResourcesPage() {
  const toast = useToast();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('handbook');
  const [accessLevel, setAccessLevel] = useState('all');
  const [allowedDepartments, setAllowedDepartments] = useState('');
  const [file, setFile] = useState(null);

  const loadResources = useCallback(async () => {
    setLoading(true);
    try {
      const res = await resourceApi.list();
      setResources(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file to upload');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('category', category);
      fd.append('accessLevel', accessLevel);
      if (accessLevel === 'department') {
        fd.append('allowedDepartments', allowedDepartments);
      }
      fd.append('file', file);
      await resourceApi.upload(fd);
      toast.success('Resource uploaded successfully');
      setTitle('');
      setDescription('');
      setFile(null);
      loadResources();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (resItem) => {
    try {
      const response = await resourceApi.downloadBlob(resItem._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resItem.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await resourceApi.remove(id);
      toast.success('Resource deleted');
      loadResources();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Onboarding Resources</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload and manage employee handbooks, HR policies, IT setup guides, and leave rules.
        </p>
      </div>

      {/* Upload Card */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Upload New Resource</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            placeholder="Resource Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="handbook">Employee Handbook</option>
            <option value="policy">Company Policy</option>
            <option value="hr_guideline">HR Guideline</option>
            <option value="it_guide">IT Setup Guide</option>
            <option value="leave_policy">Leave Policy</option>
            <option value="workplace_guideline">Workplace Guideline</option>
            <option value="onboarding_instruction">Onboarding Instruction</option>
          </select>
          <select
            value={accessLevel}
            onChange={(e) => setAccessLevel(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Employees</option>
            <option value="department">Specific Departments</option>
            <option value="admin">HR Admin Only</option>
          </select>
          <input
            type="file"
            accept=".pdf,.docx,.doc,.txt,.md,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700"
          />
        </div>

        {accessLevel === 'department' && (
          <input
            placeholder="Allowed departments (comma-separated, e.g. Engineering, Product)"
            value={allowedDepartments}
            onChange={(e) => setAllowedDepartments(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            placeholder="Brief description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload Resource'}
          </button>
        </div>
      </form>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : resources.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No resources uploaded"
          description="Upload handbooks, IT guides, or HR policy documents for your employees."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{r.title}</h3>
                      <span className="text-xs text-slate-500">
                        {CATEGORY_LABELS[r.category] || r.category}
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 uppercase">
                    {r.accessLevel}
                  </span>
                </div>
                {r.description && <p className="mt-3 text-xs text-slate-600">{r.description}</p>}
                <p className="mt-3 text-[11px] text-slate-400">
                  {r.originalName} • {formatFileSize(r.fileSize)} • Uploaded {formatDate(r.createdAt)}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <button
                  onClick={() => handleDownload(r)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  <Download className="h-3.5 w-3.5" /> Download ({r.downloadCount || 0})
                </button>
                <button
                  onClick={() => handleDelete(r._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete resource"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

