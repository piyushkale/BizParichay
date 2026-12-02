import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { authApi } from '../api/endpoints.js';
import { useToast } from '../hooks/useToast.jsx';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { showToast } = useToast();

  const [state, setState] = useState(token ? 'verifying' : 'missing');
  const [message, setMessage] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    authApi
      .verifyEmail(token)
      .then((res) => {
        if (cancelled) return;
        setState('success');
        setMessage(res?.message || 'Your email is verified and your visiting card is now live!');
      })
      .catch((err) => {
        if (cancelled) return;
        setState('error');
        setMessage(err.message || 'This verification link is invalid or has expired.');
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;
    setResending(true);
    try {
      await authApi.resendVerification(resendEmail.trim().toLowerCase());
      showToast('If an unverified account exists, a new link was sent.', 'success');
      setResendEmail('');
    } catch (err) {
      showToast(err.message || 'Could not send verification email.', 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          {state === 'verifying' && (
            <>
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-emerald-600" />
              <h1 className="mt-4 text-xl font-bold text-slate-900">Verifying your email...</h1>
            </>
          )}

          {state === 'success' && (
            <>
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h1 className="mt-4 text-xl font-bold text-slate-900">Email Verified!</h1>
              <p className="mt-2 text-sm text-slate-600">{message}</p>
              <Link
                to="/login"
                className="mt-6 inline-block w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Sign In to Dashboard
              </Link>
            </>
          )}

          {(state === 'error' || state === 'missing') && (
            <>
              <XCircle className="mx-auto h-12 w-12 text-rose-500" />
              <h1 className="mt-4 text-xl font-bold text-slate-900">Verification Needed</h1>
              <p className="mt-2 text-sm text-slate-600">
                {message || 'No verification token was provided. Request a new link below.'}
              </p>
              <form onSubmit={handleResend} className="mt-6 space-y-3 text-left">
                <input
                  type="email"
                  required
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={resending}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {resending ? 'Sending...' : 'Resend Verification Email'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
