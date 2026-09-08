import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as gigsApi from '../api/gigs';
import Input from '../components/Input';
import Button from '../components/Button';
import { SkeletonBlock } from '../components/Skeleton';
import { validateRequired, validatePositiveNumber } from '../utils/validators';

const CATEGORIES = [
  'tutoring', 'design', 'writing', 'programming', 'event-help', 'photography', 'other',
];

const emptyForm = {
  title: '',
  description: '',
  category: 'other',
  budget: '',
  deadline: '',
  location: 'Remote',
  skillsRequired: '',
};

export default function PostGig() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    gigsApi.getGigById(id).then((res) => {
      const g = res.data;
      setForm({
        title: g.title,
        description: g.description,
        category: g.category,
        budget: g.budget,
        deadline: g.deadline ? g.deadline.slice(0, 10) : '',
        location: g.location,
        skillsRequired: (g.skillsRequired || []).join(', '),
      });
      setLoading(false);
    });
  }, [id, isEdit]);

  const validate = () => {
    const errors = {
      title: validateRequired(form.title, 'Title'),
      description: validateRequired(form.description, 'Description'),
      budget: validatePositiveNumber(form.budget, 'Budget'),
    };
    setFieldErrors(errors);
    return Object.values(errors).every((e) => !e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = {
      ...form,
      budget: Number(form.budget),
      skillsRequired: form.skillsRequired
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (isEdit) {
        await gigsApi.updateGig(id, payload);
        toast.success('Gig updated');
        navigate(`/gigs/${id}`);
      } else {
        const res = await gigsApi.createGig(payload);
        toast.success('Gig posted!');
        navigate(`/gigs/${res.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl bg-surface border border-border-soft rounded-xl p-8 space-y-4">
        <SkeletonBlock className="h-5 w-1/3" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-10 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-ink mb-6">
        {isEdit ? 'Edit gig' : 'Post a new gig'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-surface border border-border-soft rounded-xl p-8 space-y-5" noValidate>
        <Input
          label="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Need a tutor for intro Statistics"
          error={fieldErrors.title}
        />
        <Input
          label="Description"
          textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe what you need done..."
          error={fieldErrors.description}
        />

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-sm font-medium text-ink-soft mb-1.5">Category</span>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-soft bg-surface focus:border-action-blue transition-colors"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replace('-', ' ')}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="Budget ($)"
            type="number"
            min="0"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            error={fieldErrors.budget}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Deadline"
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
          />
          <Input
            label="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Remote / On-campus / Hybrid"
          />
        </div>

        <Input
          label="Skills required (comma-separated)"
          value={form.skillsRequired}
          onChange={(e) => setForm({ ...form, skillsRequired: e.target.value })}
          placeholder="React, Figma, Public Speaking"
        />

        <div className="flex gap-2 pt-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Post gig'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
