import { Link } from 'react-router-dom';
import { MapPin, Clock, Users, Bookmark } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useAuth } from '../context/AuthContext';

const CATEGORY_LABELS = {
  tutoring: 'Tutoring',
  design: 'Design',
  writing: 'Writing',
  programming: 'Programming',
  'event-help': 'Event Help',
  photography: 'Photography',
  other: 'Other',
};

export default function GigCard({ gig, saved = false, onToggleSave }) {
  const { user } = useAuth();

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleSave?.(gig._id);
  };

  return (
    <Link
      to={`/gigs/${gig._id}`}
      className="relative block bg-surface border border-border-soft rounded-xl p-5 transition-all duration-150 border-l-4 border-l-action-blue/30 hover:border-action-blue hover:border-l-action-blue hover:shadow-[0_4px_20px_-4px_rgba(74,144,194,0.25)] hover:-translate-y-0.5"
    >
      {user?.role === 'freelancer' && onToggleSave && (
        <button
          onClick={handleSaveClick}
          aria-label={saved ? 'Remove from saved' : 'Save gig'}
          className="absolute top-4 right-4 text-ink-soft hover:text-campus-blue transition-colors cursor-pointer"
        >
          <Bookmark size={17} className={saved ? 'fill-campus-blue text-campus-blue' : ''} />
        </button>
      )}

      <div className="flex items-start justify-between gap-3 mb-2 pr-6">
        <h3 className="font-medium text-ink leading-snug">{gig.title}</h3>
        <StatusBadge status={gig.status} />
      </div>

      <p className="text-sm text-ink-soft line-clamp-2 mb-4">{gig.description}</p>

      <div className="flex items-center gap-4 text-xs text-ink-soft mb-3">
        <span className="flex items-center gap-1">
          <MapPin size={13} />
          {gig.location}
        </span>
        {gig.deadline && (
          <span className="flex items-center gap-1">
            <Clock size={13} />
            {new Date(gig.deadline).toLocaleDateString()}
          </span>
        )}
        {typeof gig.applicantCount === 'number' && (
          <span className="flex items-center gap-1">
            <Users size={13} />
            {gig.applicantCount} applied
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border-soft">
        <span className="text-xs font-medium text-campus-blue bg-campus-blue/12 px-2 py-1 rounded">
          {CATEGORY_LABELS[gig.category] || gig.category}
        </span>
        <span className="font-display font-semibold text-ink">${gig.budget}</span>
      </div>
    </Link>
  );
}
