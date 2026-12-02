import { useEffect, useState } from 'react';
import { Camera, Loader2, Save } from 'lucide-react';
import { profileApi } from '../../api/endpoints.js';
import { useToast } from '../../hooks/useToast.jsx';
import { DEFAULT_WORKING_HOURS, WorkingHoursEditor } from '../WorkingHoursEditor.jsx';
import { getInitials } from '../../utils/formatters.js';

export default function ProfileEditor({ profile, onProfileUpdated }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    trade: '',
    tagline: '',
    about: '',
    mobile: '',
    whatsapp: '',
    publicEmail: '',
    city: '',
    address: '',
    workingHours: DEFAULT_WORKING_HOURS,
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name || '',
      trade: profile.trade || '',
      tagline: profile.tagline || '',
      about: profile.about || '',
      mobile: profile.mobile || '',
      whatsapp: profile.whatsapp || '',
      publicEmail: profile.publicEmail || profile.public_email || '',
      city: profile.city || '',
      address: profile.address || '',
      workingHours: profile.workingHours || profile.working_hours || DEFAULT_WORKING_HOURS,
    });
    setPhotoPreview(profile.profilePhotoUrl || profile.profile_photo_url || '');
    setPhotoFile(null);
  }, [profile]);

  const handleField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      showToast('Please select a JPG, PNG, or WebP image.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Profile photo must be 5 MB or smaller.', 'error');
      return;
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let payload;
      if (photoFile) {
        payload = new FormData();
        payload.append('profilePhoto', photoFile);
        payload.append('name', form.name.trim());
        payload.append('trade', form.trade.trim());
        payload.append('tagline', form.tagline.trim());
        payload.append('about', form.about.trim());
        payload.append('mobile', form.mobile.trim());
        payload.append('whatsapp', form.whatsapp.trim());
        payload.append('publicEmail', form.publicEmail.trim());
        payload.append('city', form.city.trim());
        payload.append('address', form.address.trim());
        payload.append('workingHours', JSON.stringify(form.workingHours));
      } else {
        payload = {
          name: form.name.trim(),
          trade: form.trade.trim(),
          tagline: form.tagline.trim(),
          about: form.about.trim(),
          mobile: form.mobile.trim(),
          whatsapp: form.whatsapp.trim(),
          publicEmail: form.publicEmail.trim(),
          city: form.city.trim(),
          address: form.address.trim(),
          workingHours: form.workingHours,
        };
      }

      const res = await profileApi.updateProfile(payload);
      const updated = res?.profile || res?.user || res?.data;
      onProfileUpdated?.(updated);
      showToast('Profile saved!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Photo */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Profile Photo</h3>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt={form.name || 'Profile'}
              className="h-20 w-20 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white">
              {getInitials(form.name)}
            </div>
          )}

          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Camera className="h-4 w-4" />
              <span>Choose Photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
            <p className="mt-1.5 text-xs text-slate-500">JPG, PNG or WebP up to 5 MB.</p>
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">Business &amp; Contact Details</h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Display Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={handleField('name')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Trade / Profession *</label>
            <input
              type="text"
              required
              value={form.trade}
              onChange={handleField('trade')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Tagline</label>
          <input
            type="text"
            maxLength={160}
            value={form.tagline}
            onChange={handleField('tagline')}
            placeholder="e.g., Fast & reliable home repairs at fair prices"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">About</label>
          <textarea
            rows={4}
            value={form.about}
            onChange={handleField('about')}
            placeholder="Tell customers about your experience, specialties, and guarantees..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Phone Number *</label>
            <input
              type="tel"
              required
              value={form.mobile}
              onChange={handleField('mobile')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">WhatsApp Number</label>
            <input
              type="tel"
              value={form.whatsapp}
              onChange={handleField('whatsapp')}
              placeholder="Leave blank to use phone number"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Public Email <span className="text-xs text-slate-400">(optional)</span>
            </label>
            <input
              type="email"
              value={form.publicEmail}
              onChange={handleField('publicEmail')}
              placeholder="contact@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Service Area / City *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={handleField('city')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Shop / Street Address <span className="text-xs text-slate-400">(optional)</span>
          </label>
          <input
            type="text"
            value={form.address}
            onChange={handleField('address')}
            placeholder="Shop 12, Main Market Road..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Working Hours */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Working Hours</h3>
        <p className="mt-1 text-xs text-slate-500">Shown on your public visiting card.</p>
        <div className="mt-4">
          <WorkingHoursEditor
            value={form.workingHours}
            onChange={(workingHours) => setForm((prev) => ({ ...prev, workingHours }))}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}
