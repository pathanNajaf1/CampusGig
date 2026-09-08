import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Briefcase } from 'lucide-react';
import * as gigsApi from '../../api/gigs';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import { SkeletonGrid } from '../../components/Skeleton';

export default function ClientBoard() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gigsApi.getMyPostedGigs().then((res) => {
      setGigs(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink mb-1">My Board</h1>
          <p className="text-sm text-ink-soft">Your posted gigs. Open one to manage applicants.</p>
        </div>
        <Link to="/gigs/new">
          <Button>
            <Plus size={16} /> Post a gig
          </Button>
        </Link>
      </div>

      {loading ? (
        <SkeletonGrid count={3} />
      ) : gigs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="You haven't posted any gigs yet."
          action={
            <Link to="/gigs/new">
              <Button>Post your first gig</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gigs.map((gig) => (
            <Link
              key={gig._id}
              to={`/gigs/${gig._id}/applicants`}
              className="block bg-surface border border-border-soft rounded-xl p-5 hover:border-action-blue hover:shadow-[0_4px_20px_-4px_rgba(74,144,194,0.25)] hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="font-medium text-ink leading-snug">{gig.title}</h3>
                <StatusBadge status={gig.status} />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border-soft">
                <span className="flex items-center gap-1.5 text-sm text-ink-soft">
                  <Users size={14} /> {gig.applicantCount ?? 0} applied
                </span>
                <span className="font-display font-semibold">${gig.budget}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
