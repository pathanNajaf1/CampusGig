import { useDraggable } from '@dnd-kit/core';
import { GripVertical } from 'lucide-react';

export default function KanbanCard({ id, disabled = false, children }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    disabled,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative bg-surface border border-border-soft rounded-lg p-3.5 pl-8 transition-shadow ${
        disabled ? '' : 'hover:shadow-md hover:border-action-blue/40'
      } ${isDragging ? 'opacity-50 shadow-lg scale-[1.02]' : ''}`}
    >
      {!disabled && (
        <button
          {...listeners}
          {...attributes}
          aria-label="Drag to move"
          className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1 rounded text-ink-soft hover:text-action-blue cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical size={16} />
        </button>
      )}
      {children}
    </div>
  );
}
