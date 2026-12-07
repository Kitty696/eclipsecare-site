import { useId, useState, type FormEvent } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { PasswordField } from '../../components/account/AuthCard';
import { Card, ErrorNote, SectionTitle, SuccessNote } from '../../components/account/ui';
import { friendlyError } from '../../lib/portal';
import { site } from '../../config/site';

/** Splits "1990-04-23" into day, month and year boxes, which are easier to type than a calendar. */
const splitDate = (iso: string | null) => {
  const [year = '', month = '', day = ''] = (iso ?? '').slice(0, 10).split('-');
  return { day: day.replace(/^0/, ''), month: month.replace(/^0/, ''), year };
};

export default function PortalDetails() {
  const { user, profile, updateProfile, updatePassword } = useAuth();
  const id = useId();

  const [form, setForm] = useState(() => ({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    ndis_number: profile?.ndis_number ?? '',
    address: profile?.address ?? '',
    emergency_contact_name: profile?.emergency_contact_name ?? '',
    emergency_contact_phone: profile?.emergency_contact_phone ?? '',
    ...splitDate(profile?.date_of_birth ?? null),
  }));
  const [errors, setErrors] = useState<{ full_name?: string; ndis_number?: string; date?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSaved(false);
    setForm((current) => ({ ...current, [key]: e.target.value }));
    // The message for a field goes as soon as the person starts fixing it.
    const errorKey = key === 'day' || key === 'month' || key === 'year' ? 'date' : key;
    setErrors((current) => (errorKey in current ? { ...current, [errorKey]: undefined } : current));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.full_name.trim()) next.full_name = 'Enter your name.';

    const ndis = form.ndis_number.replace(/\s+/g, '');
    if (ndis && !/^\d{9}$/.test(ndis)) next.ndis_number = 'An NDIS number has 9 digits. Check it against your plan.';

    let dateOfBirth: string | null = null;
    if (form.day || form.month || form.year) {
      const day = Number(form.day);
      const month = Number(form.month);
      const year = Number(form.year);
      const date = new Date(Date.UTC(year, month - 1, day));
      const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
      if (!real || year < 1900 || date.getTime() > Date.now()) next.date = 'Enter a real date of birth, for example 23 4 1990.';
      else dateOfBirth = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    setErrors(next);
    setSaved(false);
    if (Object.keys(next).length) return;

    setSaving(true);
    const { error } = await updateProfile({
      full_name: form.full_name.trim(),
      phone: form.phone.trim() || null,
      ndis_number: ndis || null,
      date_of_birth: dateOfBirth,
      address: form.address.trim() || null,
      emergency_contact_name: form.emergency_contact_name.trim() || null,
      emergency_contact_phone: form.emergency_contact_phone.trim() || null,
    });
    setSaving(false);
    if (error) setErrors({ form: friendlyError(error, 'We could not save your details. Try again in a moment.') });
    else setSaved(true);
  };

  return (
    <div data-tone="blue">
      <SectionTitle title="My details" intro="Keep these up to date so we can reach you, and the right person in an emergency." />

      <form onSubmit={handleSave} noValidate>
        <Card className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">About you</h2>

          <div>
            <label htmlFor={`${id}-name`} className="field-label">
              Your name
            </label>
            <input
              id={`${id}-name`}
              type="text"
              className="input-field"
              value={form.full_name}
              onChange={set('full_name')}
              autoComplete="name"
              aria-invalid={errors.full_name ? true : undefined}
              aria-describedby={errors.full_name ? `${id}-name-error` : undefined}
            />
            {errors.full_name && (
              <span id={`${id}-name-error`} className="field-error">
                {errors.full_name}
              </span>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-phone`} className="field-label">
                Phone number
              </label>
              <input id={`${id}-phone`} type="tel" className="input-field" value={form.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" />
            </div>
            <div>
              <label htmlFor={`${id}-ndis`} className="field-label">
                NDIS number
              </label>
              <span id={`${id}-ndis-hint`} className="field-hint">
                9 digits. It is on your NDIS plan.
              </span>
              <input
                id={`${id}-ndis`}
                type="text"
                className="input-field"
                value={form.ndis_number}
                onChange={set('ndis_number')}
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={errors.ndis_number ? true : undefined}
                aria-describedby={`${id}-ndis-hint${errors.ndis_number ? ` ${id}-ndis-error` : ''}`}
              />
              {errors.ndis_number && (
                <span id={`${id}-ndis-error`} className="field-error">
                  {errors.ndis_number}
                </span>
              )}
            </div>
          </div>

          <fieldset aria-describedby={`${id}-dob-hint${errors.date ? ` ${id}-dob-error` : ''}`}>
            <legend className="field-label">Date of birth</legend>
            <span id={`${id}-dob-hint`} className="field-hint">
              For example, 23 4 1990
            </span>
            <div className="flex flex-wrap gap-3">
              {(
                [
                  ['day', 'Day', 'w-20', 'bday-day', 2],
                  ['month', 'Month', 'w-20', 'bday-month', 2],
                  ['year', 'Year', 'w-28', 'bday-year', 4],
                ] as const
              ).map(([key, label, width, auto, max]) => (
                <div key={key}>
                  <label htmlFor={`${id}-${key}`} className="mb-1 block text-sm font-semibold text-gray-800">
                    {label}
                  </label>
                  <input
                    id={`${id}-${key}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={max}
                    autoComplete={auto}
                    className={`input-field ${width}`}
                    value={form[key]}
                    onChange={set(key)}
                    aria-invalid={errors.date ? true : undefined}
                  />
                </div>
              ))}
            </div>
            {errors.date && (
              <span id={`${id}-dob-error`} className="field-error">
                {errors.date}
              </span>
            )}
          </fieldset>

          <div>
            <label htmlFor={`${id}-address`} className="field-label">
              Home address
            </label>
            <textarea id={`${id}-address`} rows={3} className="input-field" value={form.address} onChange={set('address')} autoComplete="street-address" />
          </div>

          <div>
            <p className="field-label">Email address</p>
            <p className="text-gray-800">{user?.email}</p>
            <p className="mt-1 text-sm text-gray-600">
              This is what you sign in with. To change it, call us on{' '}
              <a href={site.phoneHref} className="link">
                {site.phone}
              </a>
              .
            </p>
          </div>
        </Card>

        <Card className="mt-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Emergency contact</h2>
            <p className="mt-2 text-gray-700">Someone we can call if we are worried about you and cannot reach you.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-ec-name`} className="field-label">
                Their name
              </label>
              <input id={`${id}-ec-name`} type="text" className="input-field" value={form.emergency_contact_name} onChange={set('emergency_contact_name')} autoComplete="off" />
            </div>
            <div>
              <label htmlFor={`${id}-ec-phone`} className="field-label">
                Their phone number
              </label>
              <input
                id={`${id}-ec-phone`}
                type="tel"
                className="input-field"
                value={form.emergency_contact_phone}
                onChange={set('emergency_contact_phone')}
                autoComplete="off"
                inputMode="tel"
              />
            </div>
          </div>
        </Card>

        <div className="mt-6 space-y-4">
          {errors.form && <ErrorNote>{errors.form}</ErrorNote>}
          {saved && <SuccessNote>Your details have been saved.</SuccessNote>}
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save my details'}
          </button>
        </div>
      </form>

      <ChangePassword onChange={updatePassword} />
    </div>
  );
}

function ChangePassword({ onChange }: { onChange: (password: string) => Promise<{ error: { message: string } | null }> }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setDone(false);
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    setError('');
    setWorking(true);
    const { error: changeError } = await onChange(password);
    setWorking(false);
    if (changeError) {
      setError(friendlyError(changeError, 'We could not change your password. Try again in a moment.'));
      return;
    }
    setPassword('');
    setDone(true);
  };

  return (
    <Card className="mt-10">
      <h2 className="text-2xl font-bold text-gray-900">Change your password</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-6 max-w-md space-y-5">
        <PasswordField label="New password" hint="At least 8 characters." value={password} onChange={setPassword} autoComplete="new-password" error={error} />
        {done && <SuccessNote>Your password has been changed.</SuccessNote>}
        <button type="submit" className="btn-secondary" disabled={working}>
          {working ? 'Saving…' : 'Change password'}
        </button>
      </form>
    </Card>
  );
}
