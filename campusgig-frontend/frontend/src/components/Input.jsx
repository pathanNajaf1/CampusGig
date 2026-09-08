export default function Input({ label, error, className = '', textarea = false, ...rest }) {
  const Component = textarea ? 'textarea' : 'input';
  return (
    <label className="block">
      {label && (
        <span className="block text-sm font-medium text-ink-soft mb-1.5">{label}</span>
      )}
      <Component
        className={`w-full px-3.5 py-2.5 rounded-lg border ${
          error ? 'border-status-rejected' : 'border-border-soft'
        } bg-surface text-ink placeholder:text-slate-400 focus:border-action-blue transition-colors ${
          textarea ? 'min-h-[120px] resize-y' : ''
        } ${className}`}
        {...rest}
      />
      {error && <span className="block text-xs text-status-rejected mt-1">{error}</span>}
    </label>
  );
}
