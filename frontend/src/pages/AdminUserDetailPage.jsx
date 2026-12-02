import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, CheckCircle2, Trash2, Edit3, ExternalLink } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { adminApi } from '../api/endpoints.js';
import { useToast } from '../hooks/useToast.jsx';
import { formatDateTime } from '../utils/formatters.js';

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [statuses, setStatuses] = useState([]);

  // Modals
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [slugOpen, setSlugOpen] = useState(false);
  const [newSlug, setNewSlug] = useState('');
  const [slugNote, setSlugNote] = useState('');
  const [deleteUserOpen, setDeleteUserOpen] = useState(false);
  const [removeStatusTarget, setRemoveStatusTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUser(id);
      const u = res?.user || res?.data;
      setUser(u);
      setServices(res?.services || u?.services || []);
      setStatuses(res?.statuses || u?.statuses || []);
      setNewSlug(u?.slug || '');
    } catch (err) {
      showToast(err.message || 'Could not load user detail.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSuspend = async () => {
    setActionLoading(true);
    try {
      await adminApi.suspendUser(id, suspendReason.trim());
      showToast('User suspended.', 'success');
      setSuspendOpen(false);
      setSuspendReason('');
      await loadDetail();
    } catch (err) {
      showToast(err.message || 'Failed to suspend user.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspend = async () => {
    setActionLoading(true);
    try {
      await adminApi.unsuspendUser(id, 'Restored by admin');
      showToast('User unsuspended.', 'success');
      await loadDetail();
    } catch (err) {
      showToast(err.message || 'Failed to unsuspend user.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetSlug = async () => {
    setActionLoading(true);
    try {
      await adminApi.resetSlug(id, newSlug.trim().toLowerCase(), slugNote.trim());
      showToast('Slug updated.', 'success');
      setSlugOpen(false);
      setSlugNote('');
      await loadDetail();
    } catch (err) {
      showToast(err.message || 'Could not reset slug.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    setActionLoading(true);
    try {
      await adminApi.deleteUser(id);
      showToast('User permanently deleted.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      showToast(err.message || 'Could not delete user.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveStatus = async () => {
    if (!removeStatusTarget) return;
    setActionLoading(true);
    try {
      await adminApi.deleteStatus(removeStatusTarget.id, 'Removed by admin moderation');
      setStatuses((prev) => prev.filter((s) => s.id !== removeStatusTarget.id));
      setRemoveStatusTarget(null);
      showToast('Status removed.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not remove status.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-6">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Admin Panel
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading user profile..." />
        ) : !user ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-slate-600">User not found.</p>
          </div>
        ) : (
          <>
            {/* Summary + Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        user.status === 'suspended'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {user.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {user.trade} · {user.city}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    /{user.slug} · {user.email}
                  </p>
                </div>

                {user.status === 'active' && (
                  <Link
                    to={`/${user.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Public Card
                  </Link>
                )}
              </div>

              {user.status === 'suspended' && (user.suspendedReason || user.suspended_reason) && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  <strong>Suspension reason:</strong> {user.suspendedReason || user.suspended_reason}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs text-slate-600 bg-slate-50 rounded-xl p-4">
                <div>
                  <span className="block text-slate-400">Mobile</span>
                  <span className="font-semibold text-slate-800">{user.mobile}</span>
                </div>
                <div>
                  <span className="block text-slate-400">Email Verified</span>
                  <span className="font-semibold text-slate-800">
                    {user.emailVerifiedAt || user.email_verified_at
                      ? formatDateTime(user.emailVerifiedAt || user.email_verified_at)
                      : 'No'}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Joined</span>
                  <span className="font-semibold text-slate-800">
                    {formatDateTime(user.createdAt || user.created_at)}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Last Login</span>
                  <span className="font-semibold text-slate-800">
                    {formatDateTime(user.lastLoginAt || user.last_login_at)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100">
                {user.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => setSuspendOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Suspend User
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={handleUnsuspend}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Unsuspend User
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSlugOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Reset Slug
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteUserOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 ml-auto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete User
                </button>
              </div>
            </div>

            {/* Active Statuses */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Active Statuses ({statuses.length})
              </h2>
              {statuses.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No active statuses.</p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {statuses.map((st) => (
                    <div
                      key={st.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 flex flex-col"
                    >
                      <img
                        src={st.imageUrl || st.image_url}
                        alt={st.caption || 'Status'}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="p-3 flex flex-1 flex-col justify-between gap-2">
                        <p className="text-xs text-slate-700">{st.caption || 'No caption'}</p>
                        <button
                          type="button"
                          onClick={() => setRemoveStatusTarget(st)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove Status
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Services */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Services ({services.length})</h2>
              {services.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No services listed.</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 text-sm">
                  {services.map((svc) => (
                    <li key={svc.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-800">{svc.title}</p>
                        {svc.description && (
                          <p className="text-xs text-slate-500">{svc.description}</p>
                        )}
                      </div>
                      {svc.price && (
                        <span className="text-xs font-semibold text-emerald-700">{svc.price}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </main>

      {/* Suspend Modal */}
      <ConfirmModal
        open={suspendOpen}
        title="Suspend user account?"
        message="Suspended users cannot log in and their public visiting card returns 404."
        confirmLabel="Suspend User"
        loading={actionLoading}
        onConfirm={handleSuspend}
        onCancel={() => setSuspendOpen(false)}
      >
        <textarea
          rows={3}
          value={suspendReason}
          onChange={(e) => setSuspendReason(e.target.value)}
          placeholder="Reason for suspension (shown to user on login attempt)"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </ConfirmModal>

      {/* Reset Slug Modal */}
      <ConfirmModal
        open={slugOpen}
        title="Reset user slug"
        message="Assign a replacement slug (lowercase letters, numbers, hyphens, 3–40 chars)."
        confirmLabel="Save Slug"
        variant="primary"
        loading={actionLoading}
        onConfirm={handleResetSlug}
        onCancel={() => setSlugOpen(false)}
      >
        <div className="space-y-3">
          <input
            type="text"
            value={newSlug}
            onChange={(e) =>
              setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40))
            }
            placeholder="new-slug"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="text"
            value={slugNote}
            onChange={(e) => setSlugNote(e.target.value)}
            placeholder="Audit note (optional)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </ConfirmModal>

      {/* Delete User Modal */}
      <ConfirmModal
        open={deleteUserOpen}
        title="Permanently delete user?"
        message="This will delete the user, all services, all statuses, and their cloud assets. This action cannot be undone."
        confirmLabel="Delete Permanently"
        loading={actionLoading}
        onConfirm={handleDeleteUser}
        onCancel={() => setDeleteUserOpen(false)}
      />

      {/* Remove Status Modal */}
      <ConfirmModal
        open={Boolean(removeStatusTarget)}
        title="Remove status?"
        message="Delete this status image from the user's card and cloud storage."
        confirmLabel="Remove Status"
        loading={actionLoading}
        onConfirm={handleRemoveStatus}
        onCancel={() => setRemoveStatusTarget(null)}
      />
    </div>
  );
}
