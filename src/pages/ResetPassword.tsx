import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthCard, { PasswordField } from '../components/account/AuthCard';
import { ErrorNote, Loading } from '../components/account/ui';
import { friendlyError } from '../lib/portal';

/** Where the link in a "reset your password" email lands. Following the link signs the person in for this one job. */
export default function ResetPassword() {
  const { user, loading, updatePassword, signOut } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState<boolean | 'done'>(false);

  if (loading || working === 'done') return <Loading />;

  if (!user) {
    return (
      <AuthCard title="This link has expired">
        <p className="text-lg text-gray-800">Password links only work once, and for a short time. Ask for a new one and use it straight away.</p>
        <p className="mt-6">
          <Link to="/forgot-password" className="btn-primary">
            Send me a new link
          </Link>
        </p>
      </AuthCard>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    setError('');
    setWorking(true);
    const { error: updateError } = await updatePassword(password);
    if (updateError) {
      setError(friendlyError(updateError, 'We could not change your password. Ask for a new link and try again.'));
      setWorking(false);
      return;
    }
    // Sign out of the one-off session the link created, then ask them to sign in with the new password.
    setWorking('done');
    await signOut();
    navigate('/login', { replace: true, state: { passwordChanged: true } });
  };

  return (
    <AuthCard title="Choose a new password" intro={`For the account ${user.email ?? ''}.`}>
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {error && <ErrorNote>{error}</ErrorNote>}
        <PasswordField
          label="New password"
          hint="At least 8 characters. A few words run together is easier to remember than one hard word."
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        <button type="submit" className="btn-primary w-full" disabled={Boolean(working)}>
          {working ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </AuthCard>
  );
}
