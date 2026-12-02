import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Download, Share2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../hooks/useToast.jsx';
import { getPublicProfileUrl } from '../utils/formatters.js';

export default function QrCodeCard({ slug, name, trade }) {
  const { showToast } = useToast();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const profileUrl = getPublicProfileUrl(slug);

  useEffect(() => {
    if (!profileUrl) return;
    let cancelled = false;
    QRCode.toDataURL(profileUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [profileUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      showToast('Profile link copied!', 'success');
    } catch {
      showToast('Could not copy link. Please copy manually.', 'error');
    }
  };

  const handleShare = async () => {
    const shareText = `${name}${trade ? ` – ${trade}` : ''}\nView my digital visiting card: ${profileUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${name} | BizParichay`,
          text: shareText,
          url: profileUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${slug || 'bizparichay'}-qr.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('QR code downloaded!', 'success');
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-4 shrink-0">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${profileUrl}`}
              className="h-36 w-36 rounded-lg bg-white p-1"
            />
          ) : (
            <div className="h-36 w-36 animate-pulse rounded-lg bg-slate-200" />
          )}
          <button
            type="button"
            onClick={handleDownloadQr}
            disabled={!qrDataUrl}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download QR PNG
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Your Public Visiting Card
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 truncate">{name}</h2>
          <p className="mt-1 break-all rounded-xl bg-slate-50 px-3 py-2 text-xs sm:text-sm font-mono text-slate-700 border border-slate-200">
            {profileUrl}
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-4 w-4" />
              Copy Link
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Share2 className="h-4 w-4" />
              Share Card
            </button>
            <Link
              to={`/${slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <ExternalLink className="h-4 w-4" />
              Open Card
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
