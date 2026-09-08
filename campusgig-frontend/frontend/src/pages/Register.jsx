import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Hammer, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { validateEmail, validatePassword, validateRequired } from '../utils/validators';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'freelancer',
    university: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    const errors = {
      name: validateRequired(form.name, 'Full name'),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
    };
    setFieldErrors(errors);
    return Object.values(errors).every((e) => !e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <Briefcase size={26} className="text-campus-blue" />
          <span className="font-display text-2xl font-semibold text-campus-blue">CampusGig</span>
        </div>

        <div className="bg-surface border border-border-soft rounded-xl p-8">
          <h1 className="font-display text-xl font-semibold mb-1">Create an account</h1>
          <p className="text-sm text-ink-soft mb-6">Post gigs or start applying — you choose.</p>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => setForm({ ...form, role: 'freelancer' })}
              className={`flex flex-col items-center gap-2 py-4 rounded-lg border transition-colors cursor-pointer ${
                form.role === 'freelancer'
                  ? 'border-action-blue bg-action-blue/15 text-action-blue'
                  : 'border-border-soft text-ink-soft hover:border-slate-300'
              }`}
            >
              <Hammer size={22} />
              <span className="text-sm font-medium">Freelancer</span>
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, role: 'client' })}
              className={`flex flex-col items-center gap-2 py-4 rounded-lg border transition-colors cursor-pointer ${
                form.role === 'client'
                  ? 'border-action-blue bg-action-blue/15 text-action-blue'
                  : 'border-border-soft text-ink-soft hover:border-slate-300'
              }`}
            >
              <Building2 size={22} />
              <span className="text-sm font-medium">Client</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Alex Morgan"
              error={fieldErrors.name}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@university.edu"
              error={fieldErrors.email}
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              error={fieldErrors.password}
            />
            <Input
              label="University"
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              placeholder="State University"
            />
            {error && <p className="text-sm text-status-rejected">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p className="text-sm text-ink-soft text-center mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-action-blue font-medium hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
