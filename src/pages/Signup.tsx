import { useId, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthCard, { PasswordField } from '../components/account/AuthCard';
import { ErrorNote, Loading } from '../components/account/ui';
import { friendlyError } from '../lib/portal';
import { site } from '../config/site';

export default function Signup() {
  const { user, loading, signUp } = useAuth();
  const id = useId();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [working, setWorking] = useState(false);
  const [confirmSentTo, setConfirmSentTo] = useState('');

  if (loading && !working) return <Loading />;
  if (user) return <Navigate to="/portal" replace />;

  if (confirmSentTo) {
    return (
      <AuthCard title="Check your email">
        <div data-tone="green" className="flex gap-4">
          <span className="icon-chip h-12 w-12">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-3 text-lg text-gray-800" role="status">
            <p>
              We have sent a link to <strong className="font-semibold text-gray-900">{confirmSentTo}</strong>. Open it to confirm your email
              address, then sign in.
            </p>
            <p className="text-base text-gray-700">It can take a few minutes to arrive. If you cannot see it, check your junk mail.</p>
          </div>
        </div>
        <p className="mt-7 border-t border-gray-200 pt-6">
          <Link to="/login" className="link">
            Go to sign in
          </Link>
        </p>
      </AuthCard>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!fullName.trim()) next.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter an email address, like name@example.com.';
    if (password.length < 8) next.password = 'Choose a password with at least 8 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setWorking(true);
    const { error, needsConfirmation } = await signUp(email.trim(), password, fullName.trim());
    if (error) {
      setErrors({ form: friendlyError(error, 'We could not create the account. Try again, or call us if it keeps happening.') });
      setWorking(false);
    } else if (needsConfirmation) {
      setConfirmSentTo(email.trim());
      setWorking(false);
    }
    // Otherwise the person is signed in and this page redirects to the portal by itself.
  };

  return (
    <AuthCard title="Create an account" intro="For Eclipsecare participants and the people who help them.">
      {errors.form && <ErrorNote className="mb-6">{errors.form}</ErrorNote>}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div>
          <label htmlFor={`${id}-name`} className="field-label">
            Your name
          </label>
          <input
            id={`${id}-name`}
            type="text"
            className="input-field"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            autoComplete="name"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
          />
          {errors.name && (
            <span id={`${id}-name-error`} className="field-error">
              {errors.name}
            </span>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-email`} className="field-label">
            Email address
          </label>
          <span id={`${id}-email-hint`} className="field-hint">
            You will use this to sign in.
          </span>
          <input
            id={`${id}-email`}
            type="email"
            className="input-field"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
            autoComplete="email"
            inputMode="email"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={`${id}-email-hint${errors.email ? ` ${id}-email-error` : ''}`}
          />
          {errors.email && (
            <span id={`${id}-email-error`} className="field-error">
              {errors.email}
            </span>
          )}
        </div>

        <PasswordField
          label="Choose a password"
          hint="At least 8 characters. A few words run together is easier to remember than one hard word."
          value={password}
          onChange={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: undefined }));
          }}
          autoComplete="new-password"
          error={errors.password}
        />

        <button type="submit" className="btn-primary w-full" disabled={working}>
          {working ? 'Creating your account…' : 'Create account'}
        </button>

        <p className="text-sm text-gray-600">
          By creating an account you agree to the{' '}
          <Link to="/terms-of-use" className="link">
            website terms
          </Link>{' '}
          and{' '}
          <Link to="/privacy-policy" className="link">
            privacy policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-7 border-t border-gray-200 pt-6">
        <Link to="/login" className="link">
          I already have an account
        </Link>
      </p>
      <p className="mt-3 text-gray-700">
        Not sure whether you should have one? Call us on{' '}
        <a href={site.phoneHref} className="link">
          {site.phone}
        </a>
        .
      </p>
    </AuthCard>
  );
}
