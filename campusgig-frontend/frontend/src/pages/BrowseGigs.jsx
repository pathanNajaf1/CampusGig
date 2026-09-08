import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, SearchX, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as gigsApi from '../api/gigs';
import GigCard from '../components/GigCard';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { SkeletonGrid } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { value: '', label: 'All categories' },
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'design', label: 'Design' },
  { value: 'writing', label: 'Writing' },
  { value: 'programming', label: 'Programming' },
  { value: 'event-help', label: 'Event Help' },
  { value: 'photography', label: 'Photography' },
  { value: 'other', label: 'Other' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'budget_high', label: 'Budget: High to Low' },
  { value: 'budget_low', label: 'Budget: Low to High' },
  { value: 'most_applied', label: 'Most applied' },
];

const PAGE_LIMIT = 12;

export default function BrowseGigs() {
  const { user } = useAuth();
  const [view, setView] = useState('all'); // 'all' | 'saved'
  const [gigs, setGigs] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchSavedIds = useCallback(async () => {
    if (user?.role !== 'freelancer') return;
    try {
      const res = await gigsApi.getSavedGigs();
      setSavedIds(new Set(res.data.map((g) => g._id)));
    } catch {
      // non-critical
    }
  }, [user?.role]);

  const fetchGigs = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      try {
        const params = { page: pageNum, limit: PAGE_LIMIT, sort };
        if (search) params.search = search;
        if (category) params.category = category;
        const res = await gigsApi.getGigs(params);
        setGigs((prev) => (append ? [...prev, ...res.data] : res.data));
        setTotalPages(res.pagination.pages);
        setTotal(res.pagination.total);
        setPage(pageNum);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [search, category, sort]
  );

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gigsApi.getSavedGigs();
      setGigs(res.data);
      setSavedIds(new Set(res.data.map((g) => g._id)));
      setTotal(res.data.length);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedIds();
  }, [fetchSavedIds]);

  useEffect(() => {
    if (view === 'saved') {
      fetchSaved();
    } else {
      const timeout = setTimeout(() => fetchGigs(1, false), 300); // debounce search
      return () => clearTimeout(timeout);
    }
  }, [view, fetchGigs, fetchSaved]);

  const handleToggleSave = async (gigId) => {
    const wasSaved = savedIds.has(gigId);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (wasSaved) next.delete(gigId);
      else next.add(gigId);
      return next;
    });
    if (view === 'saved' && wasSaved) {
      setGigs((prev) => prev.filter((g) => g._id !== gigId));
    }
    try {
      await gigsApi.toggleSaveGig(gigId);
      toast.success(wasSaved ? 'Removed from saved' : 'Gig saved');
    } catch (err) {
      // Revert on failure
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.add(gigId);
        else next.delete(gigId);
        return next;
      });
      toast.error(err.response?.data?.message || 'Could not update saved gigs');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Browse Gigs</h1>
          <p className="text-sm text-ink-soft mt-1">
            {total} {total === 1 ? 'gig' : 'gigs'} {view === 'saved' ? 'saved' : 'available right now'}
          </p>
        </div>
        {user?.role === 'client' && (
          <Link to="/gigs/new">
            <Button>
              <Plus size={16} />
              Post a gig
            </Button>
          </Link>
        )}
      </div>

      {user?.role === 'freelancer' && (
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setView('all')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              view === 'all' ? 'bg-action-blue/15 text-action-blue' : 'text-ink-soft hover:bg-slate-50'
            }`}
          >
            All gigs
          </button>
          <button
            onClick={() => setView('saved')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              view === 'saved' ? 'bg-action-blue/15 text-action-blue' : 'text-ink-soft hover:bg-slate-50'
            }`}
          >
            <Bookmark size={14} />
            Saved
          </button>
        </div>
      )}

      {view === 'all' && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input
              type="text"
              placeholder="Search gigs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border-soft bg-surface focus:border-action-blue transition-colors text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-border-soft bg-surface text-sm focus:border-action-blue transition-colors"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-border-soft bg-surface text-sm focus:border-action-blue transition-colors"
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={6} />
      ) : gigs.length === 0 ? (
        <EmptyState
          icon={view === 'saved' ? Bookmark : SearchX}
          title={view === 'saved' ? "You haven't saved any gigs yet." : 'No gigs match your search yet.'}
          subtitle={
            view === 'saved'
              ? 'Tap the bookmark icon on a gig to save it for later.'
              : 'Try adjusting your filters or search term.'
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gigs.map((gig) => (
              <GigCard
                key={gig._id}
                gig={gig}
                saved={savedIds.has(gig._id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>

          {view === 'all' && page < totalPages && (
            <div className="flex justify-center mt-6">
              <Button
                variant="secondary"
                onClick={() => fetchGigs(page + 1, true)}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading...' : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
