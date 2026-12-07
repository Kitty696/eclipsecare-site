import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthCard from '../components/account/AuthCard';
import { ErrorNote, SuccessNote } from '../components/account/ui';
import { site } from '../config/site';

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth();
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError('Enter the email address you sign in with.');
      return;
    }
    setError('');
    setWorking(true);
    const { error: sendError } = await sendPasswordReset(address);
    setWorking(false);
    if (sendError && /rate limit|too many|fetch|network/i.test(sendError.message)) {
      setError('We could not send the email just now. Wait a few minutes and try again.');
      return;
    }
    // Whether or not an account exists, say the same thing, so nobody can use this page to find out who has one.
    setSentTo(address);
  };

  return (
    <AuthCard title="Reset your password" intro="Enter your email address and we will send you a link to choose a new password.">
      {sentTo ? (
        <>
          <SuccessNote>
            If there is an account for <strong className="font-semibold">{sentTo}</strong>, we have sent it a link. It can take a few minutes to
            arrive. If you cannot see it, check your junk mail.
          </SuccessNote>
          <p className="mt-6 text-gray-700">
            Still stuck? Call us on{' '}
            <a href={site.phoneHref} className="link">
              {site.phone}
            </a>
            .
          </p>
        </>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {error && <ErrorNote>{error}</ErrorNote>}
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
          <button type="submit" className="btn-primary w-full" disabled={working}>
            {working ? 'Sending…' : 'Send me a link'}
          </button>
        </form>
      )}

      <p className="mt-7 border-t border-gray-200 pt-6">
        <Link to="/login" className="link">
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}
