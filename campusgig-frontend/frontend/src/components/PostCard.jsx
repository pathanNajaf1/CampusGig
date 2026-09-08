import { useState } from 'react';
import { Heart, MessageCircle, Trash2, Megaphone } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import * as postsApi from '../api/posts';
import { useAuth } from '../context/AuthContext';

export default function PostCard({ post, onUpdate, onDelete }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const liked = post.likes?.includes(user._id);
  const isOwner = post.author?._id === user._id;

  const handleLike = async () => {
    // Optimistic update
    const wasLiked = liked;
    onUpdate({
      ...post,
      likes: wasLiked
        ? post.likes.filter((id) => id !== user._id)
        : [...post.likes, user._id],
    });
    try {
      await postsApi.toggleLike(post._id);
    } catch {
      // Revert on failure
      onUpdate(post);
      toast.error('Could not update like');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await postsApi.addComment(post._id, commentText);
      onUpdate({ ...post, comments: [...post.comments, res.data] });
      setCommentText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await postsApi.deletePost(post._id);
      onDelete(post._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete post');
    }
  };

  return (
    <div
      className={`bg-surface border rounded-xl p-5 ${
        post.isAnnouncement ? 'border-campus-blue/40' : 'border-border-soft'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-action-blue/15 flex items-center justify-center text-action-blue font-medium text-sm shrink-0">
            {post.author?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-sm font-medium text-ink">{post.author?.name}</p>
              {post.author?.role && (
                <span className="text-[10px] font-medium text-ink-soft bg-slate-100 px-1.5 py-0.5 rounded-full capitalize">
                  {post.author.role}
                </span>
              )}
              {post.isAnnouncement && (
                <span className="flex items-center gap-1 text-[10px] font-medium text-campus-blue bg-campus-blue/15 px-1.5 py-0.5 rounded-full">
                  <Megaphone size={10} /> Announcement
                </span>
              )}
            </div>
            <p className="text-xs text-ink-soft">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            className="text-ink-soft hover:text-status-rejected transition-colors cursor-pointer"
            aria-label="Delete post"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <p className="text-ink leading-relaxed whitespace-pre-wrap mb-4">{post.content}</p>

      <div className="flex items-center gap-4 pt-3 border-t border-border-soft">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
            liked ? 'text-status-rejected' : 'text-ink-soft hover:text-status-rejected'
          }`}
        >
          <Heart size={16} className={liked ? 'fill-status-rejected' : ''} />
          {post.likes?.length || 0}
        </button>
        <button
          onClick={() => setShowComments((s) => !s)}
          className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-action-blue transition-colors cursor-pointer"
        >
          <MessageCircle size={16} />
          {post.comments?.length || 0}
        </button>
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t border-border-soft space-y-3">
          {post.comments?.map((c) => (
            <div key={c._id} className="flex items-start gap-2.5">
              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-medium text-ink-soft shrink-0">
                {c.author?.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="flex-1 bg-slate-50 rounded-lg px-3 py-2">
                <p className="text-xs font-medium text-ink">{c.author?.name}</p>
                <p className="text-sm text-ink-soft">{c.text}</p>
              </div>
            </div>
          ))}
          <form onSubmit={handleComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3 py-2 rounded-lg border border-border-soft bg-surface text-sm focus:border-action-blue transition-colors"
            />
            <button
              type="submit"
              disabled={submittingComment}
              className="px-3 py-2 rounded-lg bg-action-blue text-white text-sm hover:bg-action-blue-hover transition-colors cursor-pointer disabled:opacity-50"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
