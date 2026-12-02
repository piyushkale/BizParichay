import { X, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusShareButton from './StatusShareButton.jsx';
import { formatRemainingTime } from '../utils/formatters.js';

export default function StatusModal({ status, worker, onClose, onBrandedGenerated }) {
  if (!status) return null;

  const imageUrl = status.imageUrl || status.image_url;
  const expiresAt = status.expiresAt || status.expires_at;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            <span>{formatRemainingTime(expiresAt)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close status preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="bg-slate-900 flex items-center justify-center max-h-[65vh]">
          <img
            src={imageUrl}
            alt={status.caption || `${worker.name} status update`}
            className="max-h-[65vh] w-full object-contain"
          />
        </div>

        <div className="p-4">
          {status.caption && (
            <p className="text-sm text-slate-800 whitespace-pre-line">{status.caption}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/${worker.slug}/s/${status.id}`}
              onClick={onClose}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Open permalink
            </Link>
            <StatusShareButton
              status={status}
              worker={worker}
              onBrandedGenerated={onBrandedGenerated}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
