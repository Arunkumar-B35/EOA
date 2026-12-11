import { useEffect, useState } from 'react';
import { FolderOpen, Download, Search, FileText } from 'lucide-react';
import { resourceApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { TableSkeleton } from '../../components/Skeletons';
import { EmptyState } from '../../components/EmptyState';
import { CATEGORY_LABELS, formatDate, formatFileSize } from '../../utils/formatters';

export function MyResourcesPage() {
  const toast = useToast();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      resourceApi
        .list({ search: search || undefined, category: category !== 'all' ? category : undefined })
        .then((res) => setResources(res.data || []))
        .catch((err) => toast.error(err.message))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(t);
  }, [search, category, toast]);

  const handleDownload = async (item) => {
    try {
      const response = await resourceApi.downloadBlob(item._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', item.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Company Resources</h1>
        <p className="mt-1 text-sm text-slate-500">
          Access authorized employee handbooks, HR guidelines, IT setup guides, and policies.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search handbooks and guides..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          <option value="handbook">Employee Handbook</option>
          <option value="policy">Company Policy</option>
          <option value="hr_guideline">HR Guideline</option>
          <option value="it_guide">IT Setup Guide</option>
          <option value="leave_policy">Leave Policy</option>
          <option value="workplace_guideline">Workplace Guideline</option>
          <option value="onboarding_instruction">Onboarding Instruction</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : resources.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No authorized resources available"
          description="HR administrators haven't shared resources in this category yet."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resources.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{r.title}</h3>
                    <p className="text-xs text-slate-500">
                      {CATEGORY_LABELS[r.category] || r.category}
                    </p>
                  </div>
                </div>
                {r.description && <p className="mt-3 text-xs text-slate-600">{r.description}</p>}
                <p className="mt-3 text-[11px] text-slate-400">
                  {r.originalName} • {formatFileSize(r.fileSize)} • {formatDate(r.createdAt)}
                </p>
              </div>
              <button
                onClick={() => handleDownload(r)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <Download className="h-4 w-4" /> Download File
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

