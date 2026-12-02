import { useState } from 'react';
import { Share2, Loader2 } from 'lucide-react';
import { statusApi } from '../api/endpoints.js';
import { useToast } from '../hooks/useToast.jsx';
import { getDisplayHostSlug } from '../utils/formatters.js';

export default function StatusShareButton({
  status,
  worker,
  onBrandedGenerated,
  className = '',
  label = 'Share to WhatsApp',
}) {
  const { showToast } = useToast();
  const [sharing, setSharing] = useState(false);

  const buildShareText = () => {
    const hostSlug = getDisplayHostSlug(worker.slug);
    const header = status.caption ? `${status.caption}\n\n` : '';
    return `${header}${worker.name} – ${worker.trade}\n${hostSlug}`;
  };

  const triggerDownload = (blobOrUrl, filename) => {
    const a = document.createElement('a');
    if (blobOrUrl instanceof Blob) {
      const objectUrl = URL.createObjectURL(blobOrUrl);
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } else {
      a.href = blobOrUrl;
      a.download = filename;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  const handleShare = async (e) => {
    e?.stopPropagation();
    if (sharing) return;
    setSharing(true);

    try {
      let brandedUrl = status.brandedImageUrl || status.branded_image_url;

      if (!brandedUrl) {
        const res = await statusApi.generateBranded(status.id);
        brandedUrl = res?.brandedImageUrl || res?.data?.brandedImageUrl || res?.status?.brandedImageUrl;
        if (brandedUrl) {
          onBrandedGenerated?.(status.id, brandedUrl);
        }
      }

      const imageToUse = brandedUrl || status.imageUrl || status.image_url;
      const shareText = buildShareText();
      const statusLink = `${window.location.origin}/${worker.slug}/s/${status.id}`;
      const filename = `${worker.slug}-status-${status.id}.jpg`;

      let imageBlob = null;
      if (imageToUse) {
        try {
          const response = await fetch(imageToUse, { mode: 'cors' });
          if (response.ok) {
            imageBlob = await response.blob();
          }
        } catch {
          imageBlob = null;
        }
      }

      if (imageBlob && navigator.canShare && navigator.share) {
        const file = new File([imageBlob], filename, {
          type: imageBlob.type || 'image/jpeg',
        });

        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              text: `${shareText}\n${statusLink}`,
              title: `${worker.name} – ${worker.trade}`,
            });
            return;
          } catch (err) {
            if (err?.name === 'AbortError') return;
          }
        }
      }

      // Desktop / fallback: download branded image and open WhatsApp Web/App
      if (imageBlob) {
        triggerDownload(imageBlob, filename);
      } else if (imageToUse) {
        triggerDownload(imageToUse, filename);
      }

      const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${statusLink}`)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Branded image downloaded — attach it in WhatsApp!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not prepare share image', 'error');
    } finally {
      setSharing(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      disabled={sharing}
      className={
        className ||
        'inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60'
      }
    >
      {sharing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
      <span>{sharing ? 'Preparing...' : label}</span>
    </button>
  );
}
