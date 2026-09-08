export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse bg-slate-100 rounded ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="bg-surface border border-border-soft rounded-xl p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <SkeletonBlock className="h-4 w-2/3" />
        <SkeletonBlock className="h-5 w-16 rounded-full" />
      </div>
      <SkeletonBlock className="h-3 w-full" />
      <SkeletonBlock className="h-3 w-4/5" />
      <div className="flex items-center gap-4 pt-1">
        <SkeletonBlock className="h-3 w-16" />
        <SkeletonBlock className="h-3 w-16" />
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-border-soft">
        <SkeletonBlock className="h-5 w-20 rounded" />
        <SkeletonBlock className="h-5 w-12" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonLines({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonBlock key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}
