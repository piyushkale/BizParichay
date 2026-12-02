import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import { publicApi } from '../api/endpoints.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatusShareButton from '../components/StatusShareButton.jsx';
import { formatRemainingTime, getInitials } from '../utils/formatters.js';

export default function PublicStatusPage() {
  const { slug, statusId } = useParams();
  const [loading, setLoading] = useState(true);
  const [expiredOrMissing, setExpiredOrMissing] = useState(false);
  const [worker, setWorker] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setExpiredOrMissing(false);

    publicApi
      .getStatus(slug, statusId)
      .then((res) => {
        if (!active) return;
        const data = res?.data || res;
        setWorker(data?.profile || data?.user || null);
        setStatus(data?.status || null);
      })
      .catch(() => {
        if (!active) return;
        setExpiredOrMissing(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, statusId]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading status..." />;
  }

  if (expiredOrMissing || !status || !worker) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Clock className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">This status has expired</h1>
          <p className="mt-2 text-sm text-slate-600">
            Status updates stay live for 72 hours. Visit the full visiting card to see active
            updates and contact details.
          </p>
          <Link
            to={`/${slug}`}
            className="mt-6 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            View Visiting Card
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl =
    status.brandedImageUrl || status.branded_image_url || status.imageUrl || status.image_url;
  const expiresAt = status.expiresAt || status.expires_at;
  const photoUrl = worker.profilePhotoUrl || worker.profile_photo_url;

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col">
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6 sm:py-10 space-y-4">
        <Link
          to={`/${worker.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {worker.name}&apos;s Card
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <Link to={`/${worker.slug}`} className="flex items-center gap-2.5">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={worker.name}
                  className="h-9 w-9 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white">
                  {getInitials(worker.name)}
                </div>
              )}
              <div>
                <p className="text-sm font-bold text-slate-900 leading-tight">{worker.name}</p>
                <p className="text-xs text-emerald-700 font-medium">{worker.trade}</p>
              </div>
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              <Clock className="h-3 w-3 text-emerald-600" />
              {formatRemainingTime(expiresAt)}
            </span>
          </div>

          <div className="bg-slate-950 flex items-center justify-center">
            <img
              src={imageUrl}
              alt={status.caption || `${worker.name} status`}
              className="max-h-[70vh] w-full object-contain"
            />
          </div>

          <div className="p-5 space-y-4">
            {status.caption && (
              <p className="text-sm text-slate-800 whitespace-pre-line">{status.caption}</p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <StatusShareButton
                status={status}
                worker={worker}
                onBrandedGenerated={(_, brandedUrl) =>
                  setStatus((prev) => ({
                    ...prev,
                    brandedImageUrl: brandedUrl,
                    branded_image_url: brandedUrl,
                  }))
                }
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              />
              <Link
                to={`/${worker.slug}`}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Full Card
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-slate-500">
        Powered by{' '}
        <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
          BizParichay
        </Link>
      </footer>
    </div>
  );
}
