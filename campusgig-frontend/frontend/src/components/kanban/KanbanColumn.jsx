import { useDroppable } from '@dnd-kit/core';

const ACCENT_COLORS = {
  slate: 'border-t-slate-400',
  blue: 'border-t-action-blue',
  amber: 'border-t-status-progress',
  green: 'border-t-status-completed',
  red: 'border-t-status-rejected',
};

export default function KanbanColumn({ id, title, count, accent = 'slate', children }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col bg-surface rounded-xl border border-border-soft border-t-4 ${ACCENT_COLORS[accent]} min-w-[280px] flex-1 transition-colors ${
        isOver ? 'bg-action-blue/15' : ''
      }`}
    >
      <div className="px-4 py-3 border-b border-border-soft flex items-center justify-between">
        <h3 className="font-medium text-sm text-ink">{title}</h3>
        <span className="text-xs text-ink-soft bg-slate-100 px-2 py-0.5 rounded-full">
          {count}
        </span>
      </div>
      <div className="flex-1 p-3 space-y-3 min-h-[120px]">{children}</div>
    </div>
  );
}
