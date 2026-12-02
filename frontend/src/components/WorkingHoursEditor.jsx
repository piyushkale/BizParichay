const DAYS = [
  { key: 'mon', label: 'Monday' },
  { key: 'tue', label: 'Tuesday' },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday' },
  { key: 'fri', label: 'Friday' },
  { key: 'sat', label: 'Saturday' },
  { key: 'sun', label: 'Sunday' },
];

export const DEFAULT_WORKING_HOURS = {
  mon: { open: true, from: '09:00', to: '20:00' },
  tue: { open: true, from: '09:00', to: '20:00' },
  wed: { open: true, from: '09:00', to: '20:00' },
  thu: { open: true, from: '09:00', to: '20:00' },
  fri: { open: true, from: '09:00', to: '20:00' },
  sat: { open: true, from: '09:00', to: '20:00' },
  sun: { open: false, from: '10:00', to: '14:00' },
};

export function WorkingHoursEditor({ value, onChange }) {
  const hours = value && typeof value === 'object' ? value : DEFAULT_WORKING_HOURS;

  const updateDay = (dayKey, patch) => {
    const current = hours[dayKey] || { open: false, from: '09:00', to: '18:00' };
    onChange({
      ...hours,
      [dayKey]: { ...current, ...patch },
    });
  };

  return (
    <div className="space-y-2.5">
      {DAYS.map(({ key, label }) => {
        const day = hours[key] || { open: false, from: '09:00', to: '18:00' };
        return (
          <div
            key={key}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
          >
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 min-w-[120px]">
              <input
                type="checkbox"
                checked={Boolean(day.open)}
                onChange={(e) => updateDay(key, { open: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              {label}
            </label>

            {day.open ? (
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <input
                  type="time"
                  value={day.from || '09:00'}
                  onChange={(e) => updateDay(key, { from: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800"
                />
                <span className="text-slate-400">to</span>
                <input
                  type="time"
                  value={day.to || '20:00'}
                  onChange={(e) => updateDay(key, { to: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800"
                />
              </div>
            ) : (
              <span className="text-xs font-medium text-slate-400">Closed</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function WorkingHoursDisplay({ workingHours }) {
  if (!workingHours || typeof workingHours !== 'object') return null;

  const hasAny = DAYS.some((d) => workingHours[d.key]);
  if (!hasAny) return null;

  return (
    <div className="divide-y divide-slate-100 text-sm">
      {DAYS.map(({ key, label }) => {
        const day = workingHours[key];
        if (!day) return null;
        return (
          <div key={key} className="flex items-center justify-between py-2">
            <span className="font-medium text-slate-700">{label}</span>
            {day.open ? (
              <span className="text-slate-600">
                {day.from} – {day.to}
              </span>
            ) : (
              <span className="text-slate-400">Closed</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
