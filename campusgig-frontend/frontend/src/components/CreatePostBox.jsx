import { useState } from 'react';
import toast from 'react-hot-toast';
import * as postsApi from '../api/posts';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

export default function CreatePostBox({ onCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await postsApi.createPost(content);
      onCreated(res.data);
      setContent('');
      toast.success('Posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post');
    } finally {
      setPosting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-border-soft rounded-xl p-5 mb-6">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-action-blue/15 flex items-center justify-center text-action-blue font-medium text-sm shrink-0">
          {user?.name?.[0]?.toUpperCase() || '?'}
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update, a win, or ask the community something..."
          rows={2}
          className="flex-1 px-3.5 py-2.5 rounded-lg border border-border-soft bg-paper text-ink placeholder:text-slate-400 focus:border-action-blue transition-colors resize-none text-sm"
        />
      </div>
      <div className="flex justify-end mt-3">
        <Button type="submit" size="sm" disabled={posting || !content.trim()}>
          {posting ? 'Posting...' : 'Post'}
        </Button>
      </div>
    </form>
  );
}
