import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Phone } from 'lucide-react';
import { site } from '../config/site';

const types = ['A compliment', 'A suggestion', 'A complaint'];

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/**
 * Feedback, with or without a name. Saved alongside website enquiries, so it
 * shows in the admin portal marked as feedback. If saving fails, the person
 * is offered email and phone instead.
 */
export default function FeedbackForm() {
  const id = React.useId();
  const [status, setStatus] = React.useState<Status>('idle');
  const [error, setError] = React.useState('');
  const [form, setForm] = React.useState({ type: '', message: '', name: '', contact: '', website: '' });
  const resultRef = React.useRef<HTMLDivElement>(null);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const mailtoHref = () =>
    `${site.emailHref}?subject=${encodeURIComponent('Feedback from the website')}&body=${encodeURIComponent(
      [form.type && `Type: ${form.type}`, form.name && `Name: ${form.name}`, form.contact && `Contact: ${form.contact}`]
        .filter(Boolean)
        .concat(['', form.message])
        .join('\n')
    )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.message.trim().length < 3) {
      setError('Tell us what happened or what you would like us to know.');
      document.getElementById(`${id}-message`)?.focus();
      return;
    }
    setError('');
    if (form.website) {
      setStatus('sent');
      return;
    }
    setStatus('sending');
    try {
      const contact = form.contact.trim();
      const { supabase } = await import('../lib/supabase');
      const save = supabase.from('enquiries').insert({
        kind: 'feedback',
        role: form.type || null,
        name: form.name.trim() || 'Anonymous',
        email: contact.includes('@') ? contact : null,
        phone: contact && !contact.includes('@') ? contact : null,
        message: form.message.trim(),
        services: [],
        page: window.location.pathname,
      });
      const timeout = new Promise<{ error: Error }>((resolve) => window.setTimeout(() => resolve({ error: new Error('timeout') }), 10000));
      const { error: saveError } = await Promise.race([save, timeout]);
      if (saveError) throw saveError;
      setStatus('sent');
    } catch (err) {
      console.error('Feedback could not be saved:', err);
      setStatus('failed');
    }
    window.setTimeout(() => resultRef.current?.focus(), 0);
  };

  if (status === 'sent') {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-lg border-2 border-success-600 bg-success-50 p-6 sm:p-8">
        <CheckCircle2 className="h-10 w-10 text-success-600" aria-hidden="true" />
        <h3 className="mt-3 text-2xl font-bold text-gray-900">Thank you. We have your feedback.</h3>
        <p className="mt-3 text-gray-800">
          {form.contact.trim()
            ? 'We will be in touch using the contact details you gave us.'
            : 'You did not leave contact details, so we will not be able to reply, but we will read it and act on it.'}
        </p>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div ref={resultRef} tabIndex={-1} role="alert" className="rounded-lg border-2 border-accent-500 bg-accent-50 p-6 sm:p-8">
        <h3 className="text-2xl font-bold text-gray-900">Your feedback did not send</h3>
        <p className="mt-3 text-gray-800">Something went wrong on our side. What you wrote is not lost. You can send it by email, or call us.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={mailtoHref()} className="btn-primary">
            Send it by email
          </a>
          <a href={site.phoneHref} className="btn-secondary">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {site.phone}
          </a>
          <button type="button" className="btn text-primary-800 underline decoration-2" onClick={() => setStatus('idle')}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <fieldset>
        <legend className="field-label">
          What would you like to share? <span className="font-normal text-gray-600">(optional)</span>
        </legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {types.map((type) => (
            <label key={type} className="choice">
              <input type="radio" name={`${id}-type`} value={type} checked={form.type === type} onChange={set('type')} />
              {type}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-message`} className="field-label">
          Your feedback
        </label>
        <span id={`${id}-message-hint`} className="field-hint">
          Tell us what happened, when, and what you would like us to do.
        </span>
        <textarea
          id={`${id}-message`}
          rows={5}
          className="input-field"
          value={form.message}
          onChange={set('message')}
          aria-invalid={!!error}
          aria-describedby={`${id}-message-hint${error ? ` ${id}-message-error` : ''}`}
        />
        {error && (
          <span id={`${id}-message-error`} role="alert" className="field-error">
            {error}
          </span>
        )}
      </div>

      <fieldset className="rounded-lg bg-primary-50 p-5">
        <legend className="field-label float-left mb-1 w-full">Would you like a reply?</legend>
        <p className="clear-both text-gray-700">Leave these blank to stay anonymous. We can only reply if you tell us how to reach you.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-name`} className="field-label">
              Your name <span className="font-normal text-gray-600">(optional)</span>
            </label>
            <input id={`${id}-name`} className="input-field" autoComplete="name" value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label htmlFor={`${id}-contact`} className="field-label">
              Phone or email <span className="font-normal text-gray-600">(optional)</span>
            </label>
            <input id={`${id}-contact`} className="input-field" value={form.contact} onChange={set('contact')} />
          </div>
        </div>
      </fieldset>

      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className="btn-primary flex-shrink-0 whitespace-nowrap px-8 text-lg" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send feedback'}
        </button>
        <p className="text-sm text-gray-600">
          Giving feedback does not affect your supports. See our{' '}
          <Link to="/privacy-policy" className="link">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
