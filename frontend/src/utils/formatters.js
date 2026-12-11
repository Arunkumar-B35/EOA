export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const CATEGORY_LABELS = {
  documentation: 'Documentation',
  it_setup: 'IT Setup',
  compliance: 'Compliance',
  training: 'Training',
  orientation: 'Orientation',
  other: 'Other',
  handbook: 'Employee Handbook',
  policy: 'Company Policy',
  hr_guideline: 'HR Guideline',
  it_guide: 'IT Setup Guide',
  leave_policy: 'Leave Policy',
  workplace_guideline: 'Workplace Guideline',
  onboarding_instruction: 'Onboarding Instruction',
};

export function getEffectiveTaskStatus(task) {
  if (!task) return 'pending';
  if (task.effectiveStatus) return task.effectiveStatus;
  if (task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date()) {
    return 'overdue';
  }
  return task.status;
}

