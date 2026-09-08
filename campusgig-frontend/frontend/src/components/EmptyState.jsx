export default function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="text-center py-16 bg-surface border border-border-soft rounded-xl">
      {Icon && (
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 mb-4">
          <Icon size={22} className="text-ink-soft" />
        </div>
      )}
      <p className="text-ink-soft">{title}</p>
      {subtitle && <p className="text-sm text-ink-soft/70 mt-1">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
