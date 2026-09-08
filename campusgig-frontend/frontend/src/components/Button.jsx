const VARIANTS = {
  primary:
    'bg-action-blue text-white hover:bg-action-blue-hover disabled:bg-slate-300',
  secondary:
    'bg-surface text-ink border border-border-soft hover:border-action-blue hover:text-action-blue disabled:opacity-50',
  ghost: 'bg-transparent text-ink-soft hover:text-ink disabled:opacity-50',
  danger: 'bg-surface text-status-rejected border border-status-rejected/30 hover:bg-status-rejected/5',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  onClick,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
