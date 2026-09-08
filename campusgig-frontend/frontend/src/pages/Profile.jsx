import { useState, useEffect } from 'react';
import { Star, Pencil, MessageSquareText, Briefcase, CheckCircle2, DollarSign, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import * as reviewsApi from '../api/reviews';
import * as statsApi from '../api/stats';
import { updateMe } from '../api/auth';
import Input from '../components/Input';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { SkeletonLines, SkeletonBlock } from '../components/Skeleton';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ bio: '', skills: '', university: '' });
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        bio: user.bio || '',
        skills: (user.skills || []).join(', '),
        university: user.university || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (user?._id) {
      reviewsApi.getReviewsForUser(user._id).then((res) => {
        setReviews(res.data);
        setReviewsLoading(false);
      });
      statsApi.getMyStats().then((res) => setStats(res.data)).catch(() => {});
    }
  }, [user?._id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMe({
        bio: form.bio,
        university: form.university,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      });
      await refreshUser();
      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl">
      <div className="bg-surface border border-border-soft rounded-xl p-8 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">{user.name}</h1>
            <p className="text-sm text-ink-soft capitalize mt-1">
              {user.role} {user.university && `· ${user.university}`}
            </p>
          </div>
          {!editing && (
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              <Pencil size={14} /> Edit
            </Button>
          )}
        </div>

        {user.rating?.count > 0 && (
          <div className="flex items-center gap-1.5 mb-4">
            <Star size={16} className="fill-status-progress text-status-progress" />
            <span className="font-medium">{user.rating.average}</span>
            <span className="text-sm text-ink-soft">({user.rating.count} reviews)</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-6 pb-6 border-b border-border-soft">
          {stats?.role === 'client' ? (
            <>
              <StatBlock icon={FileText} label="Gigs posted" value={stats.gigsPosted} />
              <StatBlock icon={CheckCircle2} label="Completed" value={stats.gigsCompleted} />
              <StatBlock icon={DollarSign} label="Total spent" value={`$${stats.totalSpent}`} />
            </>
          ) : stats?.role === 'freelancer' ? (
            <>
              <StatBlock icon={Briefcase} label="Applied to" value={stats.gigsApplied} />
              <StatBlock icon={CheckCircle2} label="Completed" value={stats.gigsCompleted} />
              <StatBlock icon={DollarSign} label="Total earned" value={`$${stats.totalEarned}`} />
            </>
          ) : (
            <>
              <SkeletonBlock className="h-12 w-full" />
              <SkeletonBlock className="h-12 w-full" />
              <SkeletonBlock className="h-12 w-full" />
            </>
          )}
        </div>

        {!editing ? (
          <>
            <p className="text-ink leading-relaxed mb-4">
              {user.bio || 'No bio yet — click Edit to add one.'}
            </p>
            {user.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <span key={skill} className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-ink-soft">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <Input
              label="University"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
            />
            <Input
              label="Bio"
              textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
            <Input
              label="Skills (comma-separated)"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="React, Excel, Public Speaking"
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-surface border border-border-soft rounded-xl p-8">
        <h2 className="font-display text-lg font-semibold text-ink mb-4">Reviews</h2>
        {reviewsLoading ? (
          <SkeletonLines count={3} />
        ) : reviews.length === 0 ? (
          <EmptyState icon={MessageSquareText} title="No reviews yet." />
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="pb-4 border-b border-border-soft last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-ink">{r.reviewer.name}</span>
                  <span className="flex items-center gap-0.5 text-xs text-ink-soft">
                    <Star size={12} className="fill-status-progress text-status-progress" />
                    {r.rating}
                  </span>
                </div>
                <p className="text-xs text-ink-soft mb-1">{r.gig?.title}</p>
                {r.comment && <p className="text-sm text-ink">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatBlock({ icon: Icon, label, value }) {
  return (
    <div className="bg-paper border border-border-soft rounded-lg p-3">
      <Icon size={15} className="text-ink-soft mb-1.5" />
      <p className="font-display text-lg font-semibold text-ink leading-none">{value}</p>
      <p className="text-xs text-ink-soft mt-1">{label}</p>
    </div>
  );
}
