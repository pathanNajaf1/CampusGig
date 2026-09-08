import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { validateEmail, validateRequired } from '../utils/validators';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    const errors = {
      email: validateEmail(form.email),
      password: validateRequired(form.password, 'Password'),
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
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <Briefcase size={26} className="text-campus-blue" />
          <span className="font-display text-2xl font-semibold text-campus-blue">CampusGig</span>
        </div>

        <div className="bg-surface border border-border-soft rounded-xl p-8">
          <h1 className="font-display text-xl font-semibold mb-1">Log in</h1>
          <p className="text-sm text-ink-soft mb-6">Pick up your next gig or manage your posts.</p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
              placeholder="••••••••"
              error={fieldErrors.password}
            />
            {error && <p className="text-sm text-status-rejected">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Logging in...' : 'Log in'}
            </Button>
          </form>

          <p className="text-sm text-ink-soft text-center mt-6">
            New to CampusGig?{' '}
            <Link to="/register" className="text-action-blue font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <p className="text-xs text-ink-soft text-center mt-6">
          Demo logins — freelancer@demo.com / client@demo.com, password: password123
        </p>
      </div>
    </div>
  );
}
