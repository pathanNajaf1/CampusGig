import { useState, useEffect, useCallback } from 'react';
import { Newspaper } from 'lucide-react';
import * as postsApi from '../api/posts';
import PostCard from '../components/PostCard';
import CreatePostBox from '../components/CreatePostBox';
import StatsWidget from '../components/StatsWidget';
import EmptyState from '../components/EmptyState';
import { SkeletonLines } from '../components/Skeleton';
import Button from '../components/Button';

const PAGE_LIMIT = 10;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchFeed = useCallback(async (pageNum = 1, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const res = await postsApi.getFeed({ page: pageNum, limit: PAGE_LIMIT });
      setPosts((prev) => (append ? [...prev, ...res.data] : res.data));
      setTotalPages(res.pagination.pages);
      setPage(pageNum);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed(1, false);
  }, [fetchFeed]);

  const handleCreated = (post) => setPosts((prev) => [post, ...prev]);
  const handleUpdate = (updated) =>
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  const handleDelete = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink mb-1">Home</h1>
        <p className="text-sm text-ink-soft mb-6">
          Platform news, wins, and updates from the CampusGig community.
        </p>

        <CreatePostBox onCreated={handleCreated} />

        {loading ? (
          <div className="bg-surface border border-border-soft rounded-xl p-5">
            <SkeletonLines count={4} />
          </div>
        ) : posts.length === 0 ? (
          <EmptyState icon={Newspaper} title="No posts yet." subtitle="Be the first to share something." />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))}

            {page < totalPages && (
              <div className="flex justify-center pt-2">
                <Button variant="secondary" onClick={() => fetchFeed(page + 1, true)} disabled={loadingMore}>
                  {loadingMore ? 'Loading...' : 'Load more'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="hidden lg:block">
        <StatsWidget />
      </div>
    </div>
  );
}
