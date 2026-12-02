import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Briefcase,
  Share2,
} from 'lucide-react';
import { publicApi } from '../api/endpoints.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatusShareButton from '../components/StatusShareButton.jsx';
import StatusModal from '../components/StatusModal.jsx';
import { WorkingHoursDisplay } from '../components/WorkingHoursEditor.jsx';
import { useToast } from '../hooks/useToast.jsx';
import {
  cleanPhoneForWhatsApp,
  formatRemainingTime,
  getInitials,
  getPublicProfileUrl,
} from '../utils/formatters.js';

export default function PublicProfilePage() {
  const { slug } = useParams();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [worker, setWorker] = useState(null);
  const [services, setServices] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setError('');

    publicApi
      .getProfile(slug)
      .then((res) => {
        if (!active) return;
        const data = res?.data || res;
        const profileData = data?.profile || data?.user || data;
        setWorker(profileData);
        setServices(data?.services || profileData?.services || []);
        setStatuses(data?.statuses || profileData?.statuses || []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err.message || 'Could not load visiting card.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleShareProfile = async () => {
    const url = getPublicProfileUrl(worker?.slug || slug);
    const text = `${worker.name} – ${worker.trade}\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: worker.name, text, url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Visiting card link copied!', 'success');
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const handleBrandedGenerated = (statusId, brandedUrl) => {
    setStatuses((prev) =>
      prev.map((s) =>
        s.id === statusId ? { ...s, brandedImageUrl: brandedUrl, branded_image_url: brandedUrl } : s
      )
    );
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading visiting card..." />;
  }

  if (notFound || !worker) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold text-emerald-700">BizParichay</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Card not found</h1>
          <p className="mt-2 text-sm text-slate-600">
            This visiting card link does not exist or is currently unavailable.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Create Your Own Card
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-md w-full rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  const photoUrl = worker.profilePhotoUrl || worker.profile_photo_url;
  const publicEmail = worker.publicEmail || worker.public_email;
  const whatsappNumber = cleanPhoneForWhatsApp(worker.whatsapp || worker.mobile);
  const workingHours = worker.workingHours || worker.working_hours;

  return (
    <div className="min-h-screen bg-slate-100/80 flex flex-col">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:py-10 space-y-5">
        {/* Hero Card */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-20 bg-gradient-to-r from-emerald-600 to-teal-600 flex justify-end p-3">
            <button
              type="button"
              onClick={handleShareProfile}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/20 px-3 text-xs font-semibold text-white backdrop-blur hover:bg-white/30"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share Card
            </button>
          </div>

          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-11 flex items-end gap-4">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={worker.name}
                  className="h-22 w-22 rounded-2xl border-4 border-white bg-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-22 w-22 items-center justify-center rounded-2xl border-4 border-white bg-emerald-600 text-2xl font-bold text-white shadow-md">
                  {getInitials(worker.name)}
                </div>
              )}
            </div>

            <div className="mt-3">
              <h1 className="text-2xl font-bold text-slate-900">{worker.name}</h1>
              <p className="text-sm font-semibold text-emerald-700">{worker.trade}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {worker.city}
              </p>
              {worker.tagline && (
                <p className="mt-3 text-sm text-slate-700 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-100">
                  {worker.tagline}
                </p>
              )}
            </div>

            {/* Contact CTA Buttons */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              {worker.mobile && (
                <a
                  href={`tel:${worker.mobile}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <Phone className="h-4 w-4" />
                  Call
                </a>
              )}
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              )}
              {publicEmail && (
                <a
                  href={`mailto:${publicEmail}`}
                  className="col-span-2 inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Mail className="h-4 w-4" />
                  Email
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Active Statuses */}
        {statuses.length > 0 && (
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Updates</h2>
              <span className="text-xs font-medium text-slate-500">Live for 72 hours</span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {statuses.map((st) => {
                const imgUrl = st.imageUrl || st.image_url;
                const expiresAt = st.expiresAt || st.expires_at;
                return (
                  <div
                    key={st.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedStatus(st)}
                      className="relative aspect-[4/3] w-full bg-slate-200 overflow-hidden text-left"
                    >
                      <img
                        src={imgUrl}
                        alt={st.caption || `${worker.name} status`}
                        className="h-full w-full object-cover transition hover:scale-105"
                      />
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white">
                        <Clock className="h-3 w-3 text-emerald-400" />
                        {formatRemainingTime(expiresAt)}
                      </span>
                    </button>
                    <div className="p-3 flex flex-1 flex-col justify-between gap-2.5">
                      {st.caption && (
                        <p className="text-xs sm:text-sm text-slate-800 line-clamp-2">{st.caption}</p>
                      )}
                      <StatusShareButton
                        status={st}
                        worker={worker}
                        onBrandedGenerated={handleBrandedGenerated}
                        label="Share on WhatsApp"
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* About */}
        {worker.about && (
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">About</h2>
            <p className="mt-2.5 text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {worker.about}
            </p>
          </section>
        )}

        {/* Services */}
        {services.length > 0 && (
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">Services</h2>
            </div>
            <ul className="mt-3 divide-y divide-slate-100">
              {services.map((svc) => (
                <li key={svc.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 text-sm sm:text-base">
                        {svc.title}
                      </p>
                      {svc.description && (
                        <p className="mt-1 text-xs sm:text-sm text-slate-600">{svc.description}</p>
                      )}
                    </div>
                    {svc.price && (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                        {svc.price}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Service Area & Working Hours */}
        {(worker.address || worker.city || workingHours) && (
          <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
            {(worker.city || worker.address) && (
              <div>
                <h2 className="text-base font-bold text-slate-900">Service Area &amp; Location</h2>
                <p className="mt-2 text-sm text-slate-700 font-medium">{worker.city}</p>
                {worker.address && <p className="mt-1 text-sm text-slate-600">{worker.address}</p>}
              </div>
            )}

            {workingHours && (
              <div>
                <h2 className="text-base font-bold text-slate-900 mb-2">Working Hours</h2>
                <WorkingHoursDisplay workingHours={workingHours} />
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-slate-500">
        Powered by{' '}
        <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
          BizParichay
        </Link>
      </footer>

      <StatusModal
        status={selectedStatus}
        worker={worker}
        onClose={() => setSelectedStatus(null)}
        onBrandedGenerated={handleBrandedGenerated}
      />
    </div>
  );
}
