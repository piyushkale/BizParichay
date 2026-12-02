import { useCallback, useEffect, useState } from 'react';
import { User, Briefcase, Sparkles, LayoutGrid, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import QrCodeCard from '../components/QrCodeCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ProfileEditor from '../components/dashboard/ProfileEditor.jsx';
import ServicesManager from '../components/dashboard/ServicesManager.jsx';
import StatusesManager from '../components/dashboard/StatusesManager.jsx';
import { authApi, profileApi, statusApi } from '../api/endpoints.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useToast } from '../hooks/useToast.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'statuses', label: 'Statuses', icon: Sparkles },
  { id: 'profile', label: 'Edit Profile', icon: User },
  { id: 'services', label: 'Services', icon: Briefcase },
];

export default function DashboardPage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [maxStatuses, setMaxStatuses] = useState(10);
  const [resending, setResending] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, svcRes, stRes] = await Promise.all([
        profileApi.getProfile(),
        profileApi.listServices(),
        statusApi.listMine(),
      ]);

      const prof = profRes?.profile || profRes?.user || profRes?.data;
      setProfile(prof);
      setServices(svcRes?.services || svcRes?.data || []);
      setStatuses(stRes?.statuses || stRes?.data || []);
      if (stRes?.limits?.maxActiveStatuses) {
        setMaxStatuses(stRes.limits.maxActiveStatuses);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleProfileUpdated = (updated) => {
    if (!updated) return;
    setProfile(updated);
    setUser((prev) => (prev ? { ...prev, ...updated } : updated));
  };

  const handleResendVerification = async () => {
    const email = profile?.email || user?.email;
    if (!email) return;
    setResending(true);
    try {
      await authApi.resendVerification(email);
      showToast('Verification email sent!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not resend verification email.', 'error');
    } finally {
      setResending(false);
    }
  };

  const activeUser = profile || user;
  const isVerified = Boolean(activeUser?.emailVerifiedAt || activeUser?.email_verified_at);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        {!isVerified && activeUser && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Your email is not verified yet. Verify your email so your public visiting card goes
                live.
              </span>
            </div>
            <button
              type="button"
              disabled={resending}
              onClick={handleResendVerification}
              className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {resending ? 'Sending...' : 'Resend Verification'}
            </button>
          </div>
        )}

        {/* Tab Bar */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your dashboard..." />
        ) : (
          <>
            {tab === 'overview' && activeUser && (
              <div className="space-y-6">
                <QrCodeCard
                  slug={activeUser.slug}
                  name={activeUser.name}
                  trade={activeUser.trade}
                />

                <div className="grid gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setTab('statuses')}
                    className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-emerald-300"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Active Statuses
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {statuses.length} <span className="text-sm font-normal text-slate-400">/ {maxStatuses}</span>
                    </p>
                    <p className="mt-1 text-xs text-emerald-700 font-medium">Post or share updates →</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab('services')}
                    className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-emerald-300"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Listed Services
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{services.length}</p>
                    <p className="mt-1 text-xs text-emerald-700 font-medium">Manage services →</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab('profile')}
                    className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-emerald-300"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Profile Plan
                    </p>
                    <p className="mt-2 text-2xl font-bold capitalize text-slate-900">
                      {activeUser.plan || 'free'}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700 font-medium">Edit card details →</p>
                  </button>
                </div>
              </div>
            )}

            {tab === 'statuses' && activeUser && (
              <StatusesManager
                statuses={statuses}
                maxActive={maxStatuses}
                worker={activeUser}
                onChange={setStatuses}
              />
            )}

            {tab === 'profile' && (
              <ProfileEditor profile={activeUser} onProfileUpdated={handleProfileUpdated} />
            )}

            {tab === 'services' && (
              <ServicesManager services={services} onChange={setServices} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
