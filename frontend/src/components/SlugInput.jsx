import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { slugApi } from '../api/endpoints.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { SLUG_REGEX } from '../utils/formatters.js';

export default function SlugInput({ value, onChange, onValidityChange, disabled = false }) {
  const debouncedSlug = useDebounce(value, 350);
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  useEffect(() => {
    const trimmed = debouncedSlug.trim();
    if (!trimmed) {
      setStatus({ state: 'idle', message: '' });
      onValidityChange?.(false);
      return;
    }

    if (!SLUG_REGEX.test(trimmed)) {
      setStatus({
        state: 'invalid',
        message: 'Use 3–40 lowercase letters, numbers, or hyphens only.',
      });
      onValidityChange?.(false);
      return;
    }

    let cancelled = false;
    setStatus({ state: 'checking', message: 'Checking availability...' });

    slugApi
      .check(trimmed)
      .then((res) => {
        if (cancelled) return;
        const available = Boolean(res?.available);
        setStatus({
          state: available ? 'available' : 'unavailable',
          message:
            res?.reason ||
            (available ? 'Great! This link is available.' : 'This link is already taken or reserved.'),
        });
        onValidityChange?.(available);
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus({
          state: 'error',
          message: err.message || 'Could not check slug availability right now.',
        });
        onValidityChange?.(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSlug, onValidityChange]);

  const handleInputChange = (e) => {
    const normalized = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .slice(0, 40);
    onChange(normalized);
  };

  return (
    <div>
      <label htmlFor="slug-input" className="block text-sm font-medium text-slate-700">
        Your unique profile link <span className="text-rose-500">*</span>
      </label>
      <div className="mt-1.5 flex rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
        <span className="inline-flex items-center bg-slate-50 px-3 text-xs sm:text-sm text-slate-500 border-r border-slate-200 select-none">
          bizparichay.com/
        </span>
        <input
          id="slug-input"
          type="text"
          value={value}
          disabled={disabled}
          onChange={handleInputChange}
          placeholder="piyush-technician"
          autoComplete="off"
          className="w-full px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:bg-slate-50"
        />
        <div className="flex items-center pr-3">
          {status.state === 'checking' && (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
          )}
          {status.state === 'available' && (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          )}
          {(status.state === 'unavailable' || status.state === 'invalid') && (
            <XCircle className="h-4 w-4 text-rose-500" />
          )}
        </div>
      </div>

      {status.message ? (
        <p
          className={`mt-1.5 text-xs ${
            status.state === 'available'
              ? 'text-emerald-700'
              : status.state === 'checking'
                ? 'text-slate-500'
                : 'text-rose-600'
          }`}
        >
          {status.message}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-slate-500">
          Lowercase letters, numbers and hyphens only (3–40 characters).
        </p>
      )}
    </div>
  );
}
