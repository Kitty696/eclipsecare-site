import { useId, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthCard, { PasswordField } from '../components/account/AuthCard';
import { ErrorNote, Loading, SuccessNote } from '../components/account/ui';
import { friendlyError } from '../lib/portal';

export default function Login() {
  const { user, loading, signIn } = useAuth();
  const location = useLocation();
  const state = (location.state ?? {}) as { from?: string; signedOut?: boolean; passwordChanged?: boolean };
  const id = useId();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  if (loading && !working) return <Loading />;
  // Signed in (already, or just now): go to the portal, or back to the page they were trying to open.
  if (user) return <Navigate to={state.from ?? '/portal'} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email address and your password.');
      return;
    }
    setError('');
    setWorking(true);
    const { error: signInError } = await signIn(email.trim(), password);
    if (signInError) {
      setError(friendlyError(signInError, 'We could not sign you in. Try again, or call us if it keeps happening.'));
      setWorking(false);
    }
    // On success this page redirects by itself as soon as the sign-in is registered.
  };

  return (
    <AuthCard title="Sign in" intro="Sign in to your Eclipsecare participant portal.">
      {state.signedOut && <SuccessNote className="mb-6">You have signed out.</SuccessNote>}
      {state.passwordChanged && <SuccessNote className="mb-6">Your password has been changed. Sign in with the new one.</SuccessNote>}
      {error && <ErrorNote className="mb-6">{error}</ErrorNote>}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div>
          <label htmlFor={`${id}-email`} className="field-label">
            Email address
          </label>
          <input
            id={`${id}-email`}
            type="email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
          />
        </div>

        <PasswordField label="Password" value={password} onChange={setPassword} autoComplete="current-password" />

        <button type="submit" className="btn-primary w-full" disabled={working}>
          {working ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <ul className="mt-7 space-y-2 border-t border-gray-200 pt-6">
        <li>
          <Link to="/forgot-password" className="link">
            I have forgotten my password
          </Link>
        </li>
        <li>
          <Link to="/signup" className="link">
            I do not have an account yet
          </Link>
        </li>
      </ul>
    </AuthCard>
  );
}
