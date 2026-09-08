import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Clock, Users, Star, Pencil, Trash2, MessageSquare, Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import * as gigsApi from '../api/gigs';
import * as applicationsApi from '../api/applications';
import * as messagesApi from '../api/messages';
import * as reviewsApi from '../api/reviews';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import { SkeletonBlock } from '../components/Skeleton';
import Input from '../components/Input';

const CATEGORY_LABELS = {
  tutoring: 'Tutoring',
  design: 'Design',
  writing: 'Writing',
  programming: 'Programming',
  'event-help': 'Event Help',
  photography: 'Photography',
  other: 'Other',
};

export default function GigDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [myApplication, setMyApplication] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [saved, setSaved] = useState(false);

  const isOwner = user && gig && gig.client._id === user._id;
  const isAssignedFreelancer = user && gig && gig.assignedTo && gig.assignedTo._id === user._id;

  const fetchGig = async () => {
    setLoading(true);
    try {
      const res = await gigsApi.getGigById(id);
      setGig(res.data);
    } catch {
      toast.error('Gig not found');
      navigate('/gigs');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplication = async () => {
    if (user?.role !== 'freelancer') return;
    try {
      const res = await applicationsApi.getMyApplications();
      const existing = res.data.find((a) => a.gig?._id === id);
      setMyApplication(existing || null);
    } catch {
      // non-critical
    }
  };

  const fetchSavedStatus = async () => {
    if (user?.role !== 'freelancer') return;
    try {
      const res = await gigsApi.getSavedGigs();
      setSaved(res.data.some((g) => g._id === id));
    } catch {
      // non-critical
    }
  };

  const handleToggleSave = async () => {
    const wasSaved = saved;
    setSaved(!wasSaved);
    try {
      await gigsApi.toggleSaveGig(id);
      toast.success(wasSaved ? 'Removed from saved' : 'Gig saved');
    } catch (err) {
      setSaved(wasSaved);
      toast.error(err.response?.data?.message || 'Could not update saved gigs');
    }
  };

  useEffect(() => {
    fetchGig();
    fetchMyApplication();
    fetchSavedStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    try {
      await applicationsApi.applyToGig({ gigId: id, coverNote, proposedBudget: gig.budget });
      toast.success('Application sent!');
      setShowApplyForm(false);
      fetchGig();
      fetchMyApplication();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not apply');
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this gig? This cannot be undone.')) return;
    try {
      await gigsApi.deleteGig(id);
      toast.success('Gig deleted');
      navigate('/gigs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete gig');
    }
  };

  const handleMessage = async (recipientId) => {
    try {
      const res = await messagesApi.startConversation({ recipientId, gigId: id });
      navigate(`/messages/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start conversation');
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await reviewsApi.createReview({ gigId: id, rating: reviewRating, comment: reviewComment });
      toast.success('Review submitted');
      setShowReviewForm(false);
      fetchGig();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl bg-surface border border-border-soft rounded-xl p-8 space-y-4">
        <SkeletonBlock className="h-7 w-2/3" />
        <SkeletonBlock className="h-5 w-1/3" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-3/4" />
      </div>
    );
  }
  if (!gig) return null;

  const canApply =
    user?.role === 'freelancer' && gig.status === 'open' && !myApplication && !isOwner;

  const canReview =
    gig.status === 'completed' && (isOwner || isAssignedFreelancer);

  return (
    <div className="max-w-3xl">
      <div className="bg-surface border border-border-soft rounded-xl p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink mb-2">{gig.title}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <StatusBadge status={gig.status} />
              <span className="text-xs font-medium text-campus-blue bg-campus-blue/10 px-2 py-1 rounded">
                {CATEGORY_LABELS[gig.category] || gig.category}
              </span>
            </div>
          </div>
          <span className="font-display text-2xl font-semibold text-ink shrink-0">
            ${gig.budget}
          </span>
        </div>

        <div className="flex items-center gap-5 text-sm text-ink-soft mb-6 flex-wrap">
          <span className="flex items-center gap-1.5">
            <MapPin size={15} /> {gig.location}
          </span>
          {gig.deadline && (
            <span className="flex items-center gap-1.5">
              <Clock size={15} /> Due {new Date(gig.deadline).toLocaleDateString()}
            </span>
          )}
          {isOwner && (
            <span className="flex items-center gap-1.5">
              <Users size={15} /> {gig.applicantCount ?? 0} applied
            </span>
          )}
        </div>

        <p className="text-ink leading-relaxed whitespace-pre-wrap mb-6">{gig.description}</p>

        {gig.skillsRequired?.length > 0 && (
          <div className="mb-6">
            <p className="text-sm font-medium text-ink-soft mb-2">Skills needed</p>
            <div className="flex flex-wrap gap-2">
              {gig.skillsRequired.map((skill) => (
                <span
                  key={skill}
                  className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-ink-soft"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-border-soft">
          <div>
            <p className="text-sm font-medium text-ink">{gig.client.name}</p>
            <p className="text-xs text-ink-soft">
              {gig.client.university}
              {gig.client.rating?.count > 0 && (
                <span className="inline-flex items-center gap-0.5 ml-2">
                  <Star size={11} className="fill-status-progress text-status-progress" />
                  {gig.client.rating.average} ({gig.client.rating.count})
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {isOwner && (
              <>
                <Link to={`/gigs/${id}/edit`}>
                  <Button variant="secondary" size="sm">
                    <Pencil size={14} /> Edit
                  </Button>
                </Link>
                <Button variant="danger" size="sm" onClick={handleDelete}>
                  <Trash2 size={14} /> Delete
                </Button>
              </>
            )}
            {!isOwner && user && (
              <Button variant="secondary" size="sm" onClick={() => handleMessage(gig.client._id)}>
                <MessageSquare size={14} /> Message
              </Button>
            )}
            {user?.role === 'freelancer' && !isOwner && (
              <Button variant="secondary" size="sm" onClick={handleToggleSave}>
                <Bookmark size={14} className={saved ? 'fill-campus-blue text-campus-blue' : ''} />
                {saved ? 'Saved' : 'Save'}
              </Button>
            )}
            {canApply && !showApplyForm && (
              <Button size="sm" onClick={() => setShowApplyForm(true)}>
                Apply now
              </Button>
            )}
            {myApplication && (
              <StatusBadge status={myApplication.status} />
            )}
          </div>
        </div>

        {showApplyForm && (
          <form onSubmit={handleApply} className="mt-6 pt-6 border-t border-border-soft space-y-4">
            <Input
              label="Cover note"
              textarea
              placeholder="Tell the client why you're a good fit..."
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={applying}>
                {applying ? 'Sending...' : 'Send application'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowApplyForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {canReview && !showReviewForm && (
          <div className="mt-6 pt-6 border-t border-border-soft">
            <Button variant="secondary" size="sm" onClick={() => setShowReviewForm(true)}>
              Leave a review
            </Button>
          </div>
        )}

        {showReviewForm && (
          <form onSubmit={handleReview} className="mt-6 pt-6 border-t border-border-soft space-y-4">
            <div>
              <p className="text-sm font-medium text-ink-soft mb-2">Rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setReviewRating(n)}
                    className="cursor-pointer"
                  >
                    <Star
                      size={22}
                      className={n <= reviewRating ? 'fill-status-progress text-status-progress' : 'text-slate-300'}
                    />
                  </button>
                ))}
              </div>
            </div>
            <Input
              label="Comment"
              textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How did it go?"
            />
            <div className="flex gap-2">
              <Button type="submit">Submit review</Button>
              <Button type="button" variant="ghost" onClick={() => setShowReviewForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      {isOwner && (
        <div className="mt-4">
          <Link to={`/gigs/${id}/applicants`}>
            <Button variant="secondary">
              <Users size={16} /> View applicants ({gig.applicantCount ?? 0})
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
