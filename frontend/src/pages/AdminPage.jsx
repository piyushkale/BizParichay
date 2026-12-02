import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Sparkles, Ban, Search, ClipboardList, BarChart3, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { adminApi } from '../api/endpoints.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useToast } from '../hooks/useToast.jsx';
import { formatDate, formatDateTime } from '../utils/formatters.js';

export default function AdminPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('users');

  // Stats
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Users
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [joinedAfter, setJoinedAfter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [usersData, setUsersData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Audit Log
  const [actionsPage, setActionsPage] = useState(1);
  const [actionsData, setActionsData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loadingActions, setLoadingActions] = useState(false);

  useEffect(() => {
    adminApi
      .getStats()
      .then((res) => setStats(res?.stats || res?.data || res))
      .catch((err) => showToast(err.message || 'Could not load admin stats.', 'error'))
      .finally(() => setLoadingStats(false));
  }, [showToast]);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await adminApi.listUsers({
        search: debouncedSearch,
        status: statusFilter,
        verified: verifiedFilter,
        joinedAfter,
        sortBy,
        sortOrder,
        page,
        limit: 15,
      });
      setUsersData({
        items: res?.users || res?.items || res?.data || [],
        total: res?.pagination?.total ?? res?.total ?? 0,
        totalPages: res?.pagination?.totalPages ?? res?.totalPages ?? 1,
      });
    } catch (err) {
      showToast(err.message || 'Could not load users.', 'error');
    } finally {
      setLoadingUsers(false);
    }
  }, [debouncedSearch, statusFilter, verifiedFilter, joinedAfter, sortBy, sortOrder, page, showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const fetchActions = useCallback(async () => {
    setLoadingActions(true);
    try {
      const res = await adminApi.listActions({ page: actionsPage, limit: 20 });
      setActionsData({
        items: res?.actions || res?.items || res?.data || [],
        total: res?.pagination?.total ?? res?.total ?? 0,
        totalPages: res?.pagination?.totalPages ?? res?.totalPages ?? 1,
      });
    } catch (err) {
      showToast(err.message || 'Could not load audit log.', 'error');
    } finally {
      setLoadingActions(false);
    }
  }, [actionsPage, showToast]);

  useEffect(() => {
    if (tab === 'actions') {
      fetchActions();
    }
  }, [tab, fetchActions]);

  const dailySignups = stats?.signupsPerDay || [];
  const maxDaily = Math.max(1, ...dailySignups.map((d) => Number(d.count) || 0));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Moderation Panel</h1>
            <p className="text-sm text-slate-600">Review workers, statuses, and audit history.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === 'users'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Users className="h-4 w-4" />
              Users
            </button>
            <button
              type="button"
              onClick={() => setTab('actions')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === 'actions'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Audit Log
            </button>
          </div>
        </div>

        {/* Stats */}
        {loadingStats ? (
          <LoadingSpinner label="Loading stats..." />
        ) : (
          stats && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase">Total Users</span>
                    <Users className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalUsers ?? 0}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase">Active Statuses</span>
                    <Sparkles className="h-4 w-4 text-sky-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {stats.activeStatuses ?? 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-xs font-semibold uppercase">Suspended Users</span>
                    <Ban className="h-4 w-4 text-rose-600" />
                  </div>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {stats.suspendedUsers ?? 0}
                  </p>
                </div>
              </div>

              {dailySignups.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <BarChart3 className="h-4 w-4 text-emerald-600" />
                    Signups Per Day (Last 30 Days)
                  </div>
                  <div className="mt-4 flex h-28 items-end gap-1 overflow-x-auto pt-2">
                    {dailySignups.map((d) => {
                      const count = Number(d.count) || 0;
                      const heightPct = Math.max(6, Math.round((count / maxDaily) * 100));
                      return (
                        <div
                          key={d.date}
                          title={`${d.date}: ${count} signups`}
                          className="group flex flex-1 min-w-[8px] flex-col items-center justify-end h-full"
                        >
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full rounded-t bg-emerald-500/80 group-hover:bg-emerald-600 transition-all"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {tab === 'users' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            {/* Search & Filters */}
            <div className="grid gap-3 md:grid-cols-5">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, email, slug, trade, city..."
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>

              <select
                value={verifiedFilter}
                onChange={(e) => {
                  setVerifiedFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">All Verification</option>
                <option value="true">Verified</option>
                <option value="false">Unverified</option>
              </select>

              <div className="flex gap-2">
                <select
                  value={`${sortBy}:${sortOrder}`}
                  onChange={(e) => {
                    const [by, ord] = e.target.value.split(':');
                    setSortBy(by);
                    setSortOrder(ord);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="created_at:desc">Newest first</option>
                  <option value="created_at:asc">Oldest first</option>
                  <option value="name:asc">Name A–Z</option>
                  <option value="last_login_at:desc">Recent login</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <label className="inline-flex items-center gap-2">
                <span>Joined after:</span>
                <input
                  type="date"
                  value={joinedAfter}
                  onChange={(e) => {
                    setJoinedAfter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-300 px-2 py-1 text-slate-700"
                />
              </label>
              {joinedAfter && (
                <button
                  type="button"
                  onClick={() => {
                    setJoinedAfter('');
                    setPage(1);
                  }}
                  className="text-emerald-700 font-semibold hover:underline"
                >
                  Clear date
                </button>
              )}
              <span className="ml-auto">{usersData.total} matching users</span>
            </div>

            {/* Table */}
            {loadingUsers ? (
              <LoadingSpinner label="Loading users..." />
            ) : usersData.items.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No users match your filters.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-3 pr-4">Worker</th>
                      <th className="py-3 pr-4">Slug</th>
                      <th className="py-3 pr-4">Trade / City</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 pr-4">Joined</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersData.items.map((u) => {
                      const verified = Boolean(u.emailVerifiedAt || u.email_verified_at);
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/80">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-slate-900">{u.name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-slate-700">/{u.slug}</td>
                          <td className="py-3 pr-4">
                            <p className="text-slate-800">{u.trade}</p>
                            <p className="text-xs text-slate-500">{u.city}</p>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex flex-wrap gap-1.5">
                              <span
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                  u.status === 'suspended'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {u.status}
                              </span>
                              {!verified && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                                  unverified
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-xs text-slate-500">
                            {formatDate(u.createdAt || u.created_at)}
                          </td>
                          <td className="py-3 text-right">
                            <Link
                              to={`/admin/users/${u.id}`}
                              className="inline-block rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              Manage
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {usersData.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>
                  Page {page} of {usersData.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={page >= usersData.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'actions' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Admin Audit Log</h2>
            {loadingActions ? (
              <LoadingSpinner label="Loading audit log..." />
            ) : actionsData.items.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No admin actions recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-3 pr-4">Time</th>
                      <th className="py-3 pr-4">Admin</th>
                      <th className="py-3 pr-4">Action</th>
                      <th className="py-3 pr-4">Target User</th>
                      <th className="py-3">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {actionsData.items.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 pr-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTime(a.createdAt || a.created_at)}
                        </td>
                        <td className="py-3 pr-4 text-xs font-medium text-slate-800">
                          {a.admin?.name || `#${a.adminId || a.admin_id || 'system'}`}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
                            {a.action}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-xs text-slate-700">
                          {a.targetUser ? (
                            <Link
                              to={`/admin/users/${a.targetUser.id}`}
                              className="font-semibold text-emerald-700 hover:underline"
                            >
                              {a.targetUser.name} (/{a.targetUser.slug})
                            </Link>
                          ) : (
                            <span className="text-slate-400">Deleted / N/A</span>
                          )}
                        </td>
                        <td className="py-3 text-xs text-slate-600">{a.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {actionsData.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>
                  Page {actionsPage} of {actionsData.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actionsPage <= 1}
                    onClick={() => setActionsPage((p) => p - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={actionsPage >= actionsData.totalPages}
                    onClick={() => setActionsPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
