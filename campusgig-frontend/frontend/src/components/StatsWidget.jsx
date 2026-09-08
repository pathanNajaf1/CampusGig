import { useState, useEffect } from 'react';
import { Users, Building2, Briefcase, CheckCircle2 } from 'lucide-react';
import * as statsApi from '../api/stats';
import { SkeletonBlock } from './Skeleton';

const STAT_ITEMS = [
  { key: 'totalFreelancers', label: 'Freelancers', icon: Users },
  { key: 'totalClients', label: 'Clients', icon: Building2 },
  { key: 'openGigs', label: 'Open gigs', icon: Briefcase },
  { key: 'completedGigs', label: 'Completed gigs', icon: CheckCircle2 },
];

export default function StatsWidget() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    statsApi.getStats().then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="bg-surface border border-border-soft rounded-xl p-5">
      <h3 className="font-display text-sm font-semibold text-ink mb-4">Platform activity</h3>
      <div className="space-y-3">
        {STAT_ITEMS.map(({ key, label, icon: Icon }) => (
          <div key={key} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-ink-soft">
              <Icon size={15} />
              {label}
            </span>
            {stats ? (
              <span className="text-sm font-medium text-ink">{stats[key]}</span>
            ) : (
              <SkeletonBlock className="h-4 w-8" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
