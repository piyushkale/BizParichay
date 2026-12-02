import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import SlugInput from '../components/SlugInput.jsx';
import { authApi } from '../api/endpoints.js';
import { useToast } from '../hooks/useToast.jsx';

export default function RegisterPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    slug: '',
    trade: '',
    mobile: '',
    city: '',
  });
  const [slugValid, setSlugValid] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [registeredEmail, setRegisteredEmail] = useState('');

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!slugValid) {
      setError('Please choose an available profile link.');
      return;
    }

    setSubmitting(true);
    try {
      await authApi.register({
        ...form,
        slug: form.slug.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
      });
      setRegisteredEmail(form.email.trim().toLowerCase());
      showToast('Account created! Please check your email to verify.', 'success');
    } catch (err) {
      setError(err.message || 'Registration failed. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-md px-4 py-14">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <MailCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">Verify your email</h1>
            <p className="mt-2 text-sm text-slate-600">
              We sent a verification link to <span className="font-semibold">{registeredEmail}</span>.
              Your digital visiting card goes live immediately after you verify your email.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/login"
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Go to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-lg px-4 py-8 sm:py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Create your free visiting card</h1>
          <p className="mt-1 text-sm text-slate-600">
            Takes 1 minute. Your card goes live right after email verification.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700">
                Full name or business name <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={form.name}
                onChange={updateField('name')}
                placeholder="Piyush Sharma"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <SlugInput
              value={form.slug}
              onChange={(slug) => setForm((prev) => ({ ...prev, slug }))}
              onValidityChange={setSlugValid}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-trade" className="block text-sm font-medium text-slate-700">
                  Trade / Profession <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-trade"
                  type="text"
                  required
                  value={form.trade}
                  onChange={updateField('trade')}
                  placeholder="AC Technician, Plumber, Tailor..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div>
                <label htmlFor="reg-city" className="block text-sm font-medium text-slate-700">
                  City / Area <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={updateField('city')}
                  placeholder="Indiranagar, Bengaluru"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-mobile" className="block text-sm font-medium text-slate-700">
                Mobile number <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-mobile"
                type="tel"
                required
                value={form.mobile}
                onChange={updateField('mobile')}
                placeholder="9876543210"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
                Email address <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={updateField('email')}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={updateField('password')}
                placeholder="At least 8 characters"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Creating account...' : 'Create My Visiting Card'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
