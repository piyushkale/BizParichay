import { useState } from 'react';
import { ImagePlus, Trash2, Clock, Loader2 } from 'lucide-react';
import { statusApi } from '../../api/endpoints.js';
import { useToast } from '../../hooks/useToast.jsx';
import StatusShareButton from '../StatusShareButton.jsx';
import ConfirmModal from '../ConfirmModal.jsx';
import StatusModal from '../StatusModal.jsx';
import { formatRemainingTime } from '../../utils/formatters.js';

export default function StatusesManager({ statuses, maxActive = 10, worker, onChange }) {
  const { showToast } = useToast();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [activeModalStatus, setActiveModalStatus] = useState(null);

  const atLimit = statuses.length >= maxActive;

  const handleFileSelect = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(selected.type)) {
      showToast('Only JPG, PNG, or WebP images are allowed.', 'error');
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      showToast('Status image must be 5 MB or smaller.', 'error');
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const clearUpload = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setCaption('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select an image to upload.', 'error');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      if (caption.trim()) {
        formData.append('caption', caption.trim());
      }

      const res = await statusApi.create(formData);
      const created = res?.status || res?.data;
      onChange([created, ...statuses]);
      clearUpload();
      showToast('Status published! Live for 72 hours.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not upload status.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await statusApi.remove(deleteTarget.id);
      onChange(statuses.filter((s) => s.id !== deleteTarget.id));
      showToast('Status deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Could not delete status.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleBrandedGenerated = (statusId, brandedUrl) => {
    onChange(
      statuses.map((s) =>
        s.id === statusId ? { ...s, brandedImageUrl: brandedUrl, branded_image_url: brandedUrl } : s
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">Post a 72-Hour Status</h3>
            <p className="text-xs text-slate-500">
              Share work photos, offers, or shop notices. Auto-expires after 3 days.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              atLimit ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {statuses.length} / {maxActive} active
          </span>
        </div>

        {atLimit ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            You have reached the limit of {maxActive} active statuses. Delete an older status below
            to post a new one.
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <label className="flex h-40 w-full sm:w-44 shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-emerald-500 hover:bg-emerald-50/30 overflow-hidden">
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-2 p-4 text-center text-slate-500">
                    <ImagePlus className="h-7 w-7 text-emerald-600" />
                    <span className="text-xs font-semibold">Select Image</span>
                    <span className="text-[11px]">JPG, PNG, WebP · max 5MB</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>

              <div className="flex-1 space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-slate-700">
                      Caption <span className="text-xs text-slate-400">(optional)</span>
                    </label>
                    <span className="text-xs text-slate-400">{caption.length}/150</span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={150}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="e.g., Completed modular kitchen wiring today! Call for estimates."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={uploading || !file}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {uploading ? 'Uploading...' : 'Publish Status'}
                  </button>
                  {file && (
                    <button
                      type="button"
                      onClick={clearUpload}
                      className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </form>

      {/* Active Statuses */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Active Statuses</h3>

        {statuses.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            You have no active statuses right now. Upload a photo above and share it on WhatsApp!
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statuses.map((st) => {
              const imgUrl = st.imageUrl || st.image_url;
              const expiresAt = st.expiresAt || st.expires_at;
              return (
                <div
                  key={st.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                >
                  <button
                    type="button"
                    onClick={() => setActiveModalStatus(st)}
                    className="relative aspect-[4/3] w-full bg-slate-200 overflow-hidden"
                  >
                    <img
                      src={imgUrl}
                      alt={st.caption || 'Status'}
                      className="h-full w-full object-cover transition hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white">
                      <Clock className="h-3 w-3 text-emerald-400" />
                      {formatRemainingTime(expiresAt)}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <p className="text-sm text-slate-800 line-clamp-2">
                      {st.caption || <span className="italic text-slate-400">No caption</span>}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <StatusShareButton
                        status={st}
                        worker={worker}
                        onBrandedGenerated={handleBrandedGenerated}
                        label="Share"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(st)}
                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete status"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete status?"
        message="This status will be permanently removed from your visiting card."
        confirmLabel="Delete Status"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <StatusModal
        status={activeModalStatus}
        worker={worker}
        onClose={() => setActiveModalStatus(null)}
        onBrandedGenerated={handleBrandedGenerated}
      />
    </div>
  );
}
