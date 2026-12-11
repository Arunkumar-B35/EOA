import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Upload, Trash2, FileCheck2, Shield, Sparkles, Database, MessageSquare } from 'lucide-react';
import { aiApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Skeletons';
import { EmptyState } from '../../components/EmptyState';
import { CATEGORY_LABELS, formatDate, formatFileSize } from '../../utils/formatters';

export function AiKnowledgeBasePage() {
  const toast = useToast();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [ingestingFaqs, setIngestingFaqs] = useState(false);
  const [aiHealth, setAiHealth] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('handbook');
  const [accessLevel, setAccessLevel] = useState('all');
  const [allowedDepartments, setAllowedDepartments] = useState('');
  const [file, setFile] = useState(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const [docsRes, healthRes] = await Promise.all([
        aiApi.listDocuments(),
        aiApi.health().catch(() => null),
      ]);
      setDocuments(docsRes.data || []);
      if (healthRes) setAiHealth(healthRes);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleIngestFaqs = async () => {
    setIngestingFaqs(true);
    try {
      const res = await aiApi.ingestFaq(false);
      toast.success(
        `${res.message} (${res.data?.upsertedCount ?? res.totalRecords} upserted, ${res.data?.skippedCount ?? 0} existing)`
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIngestingFaqs(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please choose a PDF, DOCX, TXT, or MD file');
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
      await aiApi.uploadDocument(fd);
      toast.success('Document parsed, embedded, and indexed in Pinecone');
      setTitle('');
      setDescription('');
      setFile(null);
      loadDocuments();
    } catch (err) {
      toast.error(err.message);
      loadDocuments();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await aiApi.deleteDocument(id);
      toast.success('Document and Pinecone vectors deleted');
      loadDocuments();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Knowledge Base (RAG)</h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload company policies (PDF/DOCX/TXT) to chunk, embed, and index into Pinecone for grounded AI Q&A.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/ai-assistant"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <MessageSquare className="h-4 w-4" />
            Open AI Chatbot
          </Link>
          <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-medium text-indigo-700">
            <Shield className="h-4 w-4" />
            {aiHealth ? `AI Status: ${aiHealth.status}` : 'Access-filtered retrieval active'}
          </div>
          <button
            type="button"
            onClick={handleIngestFaqs}
            disabled={ingestingFaqs}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            {ingestingFaqs ? 'Ingesting FAQs...' : 'Ingest Onboarding FAQs to Pinecone'}
          </button>
        </div>
      </div>

      {/* Upload & Index Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Ingest Document into Pinecone</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            placeholder="Document Title (e.g., Leave Policy 2026)"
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
            <option value="leave_policy">Leave Policy</option>
            <option value="it_guide">IT Setup Guide</option>
            <option value="hr_guideline">HR Guideline</option>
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
            <option value="admin">Admin Only (Private)</option>
          </select>
          <input
            type="file"
            accept=".pdf,.docx,.txt,.md"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700"
          />
        </div>

        {accessLevel === 'department' && (
          <input
            placeholder="Allowed departments (comma-separated, e.g., Engineering, Design)"
            value={allowedDepartments}
            onChange={(e) => setAllowedDepartments(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            placeholder="Short summary of policy contents (optional)"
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
            {uploading ? 'Extracting & Embedding...' : 'Upload & Index'}
          </button>
        </div>
      </form>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : documents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No AI knowledge base documents indexed"
          description="Upload company handbooks or policy PDFs/DOCX files so employees can query them via the AI assistant."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Document</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Access</th>
                  <th className="px-6 py-3.5">Vectors / Pages</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <FileCheck2 className="h-4 w-4 text-indigo-600 shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-900">{doc.title}</p>
                          <p className="text-xs text-slate-400">
                            {doc.originalName} ({formatFileSize(doc.fileSize)}) • {formatDate(doc.createdAt)}
                          </p>
                          {doc.errorMessage && (
                            <p className="mt-1 text-xs text-rose-600">{doc.errorMessage}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {CATEGORY_LABELS[doc.category] || doc.category}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 uppercase">
                        {doc.accessLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 tabular-nums">
                      {doc.chunkCount} chunks • {doc.pageCount} pg
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge value={doc.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(doc._id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete document & vectors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

