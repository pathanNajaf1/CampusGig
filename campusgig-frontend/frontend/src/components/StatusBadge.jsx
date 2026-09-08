const STATUS_STYLES = {
  open: { color: 'text-action-blue', bg: 'bg-action-blue/15', label: 'Open' },
  'in-progress': { color: 'text-status-progress', bg: 'bg-status-progress/10', label: 'In progress' },
  completed: { color: 'text-status-completed', bg: 'bg-status-completed/10', label: 'Completed' },
  cancelled: { color: 'text-ink-soft', bg: 'bg-slate-100', label: 'Cancelled' },
  pending: { color: 'text-status-pending', bg: 'bg-status-pending/10', label: 'Pending' },
  accepted: { color: 'text-status-accepted', bg: 'bg-status-accepted/10', label: 'Accepted' },
  rejected: { color: 'text-status-rejected', bg: 'bg-status-rejected/10', label: 'Rejected' },
  withdrawn: { color: 'text-ink-soft', bg: 'bg-slate-100', label: 'Withdrawn' },
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.open;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${style.color} ${style.bg}`}
    >
      {style.label}
    </span>
  );
}
