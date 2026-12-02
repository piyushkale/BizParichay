import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { profileApi } from '../../api/endpoints.js';
import { useToast } from '../../hooks/useToast.jsx';
import ConfirmModal from '../ConfirmModal.jsx';

const EMPTY_FORM = { title: '', description: '', price: '' };

export default function ServicesManager({ services, onChange }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const startEdit = (svc) => {
    setEditingId(svc.id);
    setForm({
      title: svc.title || '',
      description: svc.description || '',
      price: svc.price || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        price: form.price.trim() || null,
      };

      if (editingId) {
        const res = await profileApi.updateService(editingId, payload);
        const updated = res?.service || res?.data;
        onChange(services.map((s) => (s.id === editingId ? updated : s)));
        showToast('Service updated!', 'success');
      } else {
        const res = await profileApi.createService(payload);
        const created = res?.service || res?.data;
        onChange([...services, created]);
        showToast('Service added!', 'success');
      }
      cancelEdit();
    } catch (err) {
      showToast(err.message || 'Could not save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await profileApi.deleteService(deleteTarget.id);
      onChange(services.filter((s) => s.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) cancelEdit();
      showToast('Service removed.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Could not delete service.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const moveService = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;

    const reordered = [...services];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const previous = services;
    onChange(reordered);

    try {
      await profileApi.reorderServices(reordered.map((s) => s.id));
    } catch (err) {
      onChange(previous);
      showToast(err.message || 'Could not save order.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
      >
        <h3 className="text-base font-bold text-slate-900">
          {editingId ? 'Edit Service' : 'Add a Service'}
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Service Title *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Split AC Jet Servicing"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Price <span className="text-xs text-slate-400">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={60}
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              placeholder="e.g., ₹499 or Starts at ₹300"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Description <span className="text-xs text-slate-400">(optional)</span>
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Brief details about what is included..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {editingId ? 'Save Changes' : 'Add Service'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Your Services ({services.length})</h3>
          {services.length > 1 && (
            <span className="text-xs text-slate-500">Use arrows to reorder</span>
          )}
        </div>

        {services.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No services added yet. Add your main services above so customers know what you offer.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {services.map((svc, idx) => (
              <li key={svc.id} className="flex items-start justify-between gap-3 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{svc.title}</span>
                    {svc.price && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {svc.price}
                      </span>
                    )}
                  </div>
                  {svc.description && (
                    <p className="mt-1 text-sm text-slate-600">{svc.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveService(idx, -1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === services.length - 1}
                    onClick={() => moveService(idx, 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(svc)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-700"
                    aria-label="Edit service"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(svc)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Delete service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete service?"
        message={`Remove "${deleteTarget?.title}" from your visiting card?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
