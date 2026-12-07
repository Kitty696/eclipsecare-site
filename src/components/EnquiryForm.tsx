import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Phone } from 'lucide-react';
import { services } from '../data/services';
import { site } from '../config/site';

type Variant = 'enquiry' | 'referral';

interface EnquiryFormProps {
  variant?: Variant;
  /** Pre-ticks a service, e.g. when the form sits on that service's page. */
  defaultService?: string;
}

const roles: Record<Variant, string[]> = {
  enquiry: ['I am an NDIS participant', 'I am a family member or carer', 'I am a support coordinator', 'Someone else'],
  referral: ['Support coordinator', 'Local area coordinator', 'Plan manager', 'Family member or carer', 'Other'],
};

type Status = 'idle' | 'sending' | 'sent' | 'failed';

interface Errors {
  name?: string;
  contact?: string;
  participantName?: string;
  consent?: string;
}

/**
 * The message form used on the contact, referral and service pages.
 *
 * Messages are saved to the `enquiries` table in Supabase, where they show
 * up in the admin portal. If saving fails for any reason, the person is
 * shown their message ready to send by email instead, so nothing is lost.
 */
export default function EnquiryForm({ variant = 'enquiry', defaultService }: EnquiryFormProps) {
  const isReferral = variant === 'referral';
  const id = React.useId();
  const [status, setStatus] = React.useState<Status>('idle');
  const [errors, setErrors] = React.useState<Errors>({});
  const [form, setForm] = React.useState({
    role: '',
    name: '',
    organisation: '',
    phone: '',
    email: '',
    preferred: 'Phone',
    participantName: '',
    area: '',
    services: defaultService ? [defaultService] : ([] as string[]),
    message: '',
    supporter: '',
    consent: false,
    website: '', // honeypot: people never see or fill this
  });
  const confirmationRef = React.useRef<HTMLDivElement>(null);
  const errorSummaryRef = React.useRef<HTMLDivElement>(null);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const toggleService = (title: string) =>
    setForm((f) => ({
      ...f,
      services: f.services.includes(title) ? f.services.filter((s) => s !== title) : [...f.services, title],
    }));

  const validate = (): Errors => {
    const found: Errors = {};
    if (!form.name.trim()) found.name = 'Enter your name.';
    const phoneOk = form.phone.replace(/\D/g, '').length >= 8;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (form.phone.trim() && !phoneOk) found.contact = 'Check the phone number. It looks too short.';
    else if (form.email.trim() && !emailOk) found.contact = 'Check the email address. It should look like name@example.com.';
    else if (!phoneOk && !emailOk) found.contact = 'Enter a phone number or an email address so we can reply.';
    if (isReferral && !form.participantName.trim()) found.participantName = "Enter the participant's first name.";
    if (isReferral && !form.consent) found.consent = 'Confirm that the participant has agreed to this referral.';
    return found;
  };

  const summaryLines = () =>
    [
      isReferral ? 'New referral from the website' : 'New enquiry from the website',
      '',
      `Name: ${form.name}`,
      form.role && `About me: ${form.role}`,
      form.organisation && `Organisation: ${form.organisation}`,
      form.phone && `Phone: ${form.phone}`,
      form.email && `Email: ${form.email}`,
      `Best way to reply: ${form.preferred}`,
      isReferral && `Participant's first name: ${form.participantName}`,
      isReferral && 'The participant has agreed to this referral: yes',
      form.area && `Suburb or area: ${form.area}`,
      form.supporter && `Please also include: ${form.supporter}`,
      form.services.length > 0 && `Interested in: ${form.services.join(', ')}`,
      '',
      form.message,
    ].filter((line) => line !== false && line !== undefined) as string[];

  const mailtoHref = () =>
    `${site.emailHref}?subject=${encodeURIComponent(isReferral ? 'Referral from the website' : 'Enquiry from the website')}&body=${encodeURIComponent(
      summaryLines().join('\n')
    )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }
    if (form.website) {
      setStatus('sent'); // a bot filled the hidden field: pretend it worked, save nothing
      return;
    }

    setStatus('sending');
    try {
      // The database code is only fetched when a form is actually sent.
      const { supabase } = await import('../lib/supabase');
      const save = supabase.from('enquiries').insert({
        kind: variant,
        role: form.role || null,
        name: form.name.trim(),
        organisation: form.organisation.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        preferred_contact: form.preferred,
        participant_name: isReferral ? form.participantName.trim() : null,
        consent_confirmed: isReferral ? form.consent : null,
        area: form.area.trim() || null,
        supporter: form.supporter.trim() || null,
        services: form.services,
        message: form.message.trim() || null,
        page: window.location.pathname,
      });
      const timeout = new Promise<{ error: Error }>((resolve) =>
        window.setTimeout(() => resolve({ error: new Error('timeout') }), 10000)
      );
      const { error } = await Promise.race([save, timeout]);
      if (error) throw error;
      setStatus('sent');
    } catch (err) {
      console.error('Enquiry could not be saved:', err);
      setStatus('failed');
    }
    window.setTimeout(() => confirmationRef.current?.focus(), 0);
  };

  if (status === 'sent') {
    return (
      <div ref={confirmationRef} tabIndex={-1} role="status" className="rounded-lg border-2 border-success-600 bg-success-50 p-6 sm:p-8">
        <CheckCircle2 className="h-10 w-10 text-success-600" aria-hidden="true" />
        <h3 className="mt-3 text-2xl font-bold text-gray-900">Thank you{form.name ? `, ${form.name.trim().split(' ')[0]}` : ''}. We have your message.</h3>
        <p className="mt-3 text-gray-800">
          We aim to reply within one business day, by {form.preferred.toLowerCase()}. If it is urgent, call us on{' '}
          <a href={site.phoneHref} className="link">
            {site.phone}
          </a>
          .
        </p>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div ref={confirmationRef} tabIndex={-1} role="alert" className="rounded-lg border-2 border-accent-500 bg-accent-50 p-6 sm:p-8">
        <h3 className="text-2xl font-bold text-gray-900">Your message did not send</h3>
        <p className="mt-3 text-gray-800">
          Something went wrong on our side. Your message is not lost. You can send it by email with one tap, or call us.
        </p>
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

  const errorList = Object.entries(errors) as [keyof Errors, string][];
  const fieldIds: Record<keyof Errors, string> = {
    name: `${id}-name`,
    contact: `${id}-phone`,
    participantName: `${id}-participant`,
    consent: `${id}-consent`,
  };

  // Fields that the short enquiry form tucks under "Add more detail".
  const roleField = (
    <fieldset>
      <legend className="field-label">{isReferral ? 'Your role' : 'Which best describes you?'}</legend>
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        {roles[variant].map((role) => (
          <label key={role} className="choice">
            <input type="radio" name={`${id}-role`} value={role} checked={form.role === role} onChange={set('role')} />
            {role}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const areaField = (
    <div>
      <label htmlFor={`${id}-area`} className="field-label">
        Suburb or area <span className="font-normal text-gray-600">(optional)</span>
      </label>
      <input id={`${id}-area`} className="input-field" autoComplete="address-level2" value={form.area} onChange={set('area')} />
    </div>
  );

  const supporterField = (
    <div>
      <label htmlFor={`${id}-supporter`} className="field-label">
        Would you like someone else included? <span className="font-normal text-gray-600">(optional)</span>
      </label>
      <span id={`${id}-supporter-hint`} className="field-hint">
        For example a family member, carer or support coordinator. Give their name and how to reach them.
      </span>
      <input id={`${id}-supporter`} className="input-field" value={form.supporter} onChange={set('supporter')} aria-describedby={`${id}-supporter-hint`} />
    </div>
  );

  const servicesField = (
    <fieldset>
      <legend className="field-label">
        {isReferral ? 'What support are they looking for?' : 'What support are you interested in?'}{' '}
        <span className="font-normal text-gray-600">(optional)</span>
      </legend>
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        {services.map((service) => (
          <label key={service.slug} className="choice">
            <input type="checkbox" checked={form.services.includes(service.title)} onChange={() => toggleService(service.title)} />
            {service.title}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {errorList.length > 0 && (
        <div ref={errorSummaryRef} tabIndex={-1} role="alert" className="callout-urgent">
          <h3 className="text-lg font-bold text-error-800">Please check {errorList.length === 1 ? 'one thing' : `${errorList.length} things`}</h3>
          <ul className="mt-2 space-y-1">
            {errorList.map(([field, message]) => (
              <li key={field}>
                <a href={`#${fieldIds[field]}`} className="font-semibold text-error-800 underline">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isReferral && roleField}

      {!isReferral && form.services.length > 0 && (
        <p className="rounded-lg bg-primary-50 px-4 py-3 text-gray-800">
          Your message will be marked as about <strong className="font-semibold text-gray-900">{form.services.join(', ')}</strong>.
        </p>
      )}

      <div className={isReferral ? 'grid gap-6 sm:grid-cols-2' : ''}>
        <div>
          <label htmlFor={`${id}-name`} className="field-label">
            Your name
          </label>
          <input
            id={`${id}-name`}
            className="input-field"
            autoComplete="name"
            value={form.name}
            onChange={set('name')}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
          />
          {errors.name && (
            <span id={`${id}-name-error`} className="field-error">
              {errors.name}
            </span>
          )}
        </div>
        {isReferral && (
          <div>
            <label htmlFor={`${id}-org`} className="field-label">
              Organisation <span className="font-normal text-gray-600">(optional)</span>
            </label>
            <input id={`${id}-org`} className="input-field" autoComplete="organization" value={form.organisation} onChange={set('organisation')} />
          </div>
        )}
      </div>

      <div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-phone`} className="field-label">
              Phone
            </label>
            <input
              id={`${id}-phone`}
              type="tel"
              inputMode="tel"
              className="input-field"
              autoComplete="tel"
              value={form.phone}
              onChange={set('phone')}
              aria-invalid={!!errors.contact}
              aria-describedby={`${id}-contact-hint`}
            />
          </div>
          <div>
            <label htmlFor={`${id}-email`} className="field-label">
              Email
            </label>
            <input
              id={`${id}-email`}
              type="email"
              inputMode="email"
              className="input-field"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              aria-invalid={!!errors.contact}
              aria-describedby={`${id}-contact-hint`}
            />
          </div>
        </div>
        <span id={`${id}-contact-hint`} className={errors.contact ? 'field-error' : 'mt-1.5 block text-sm text-gray-600'}>
          {errors.contact ?? 'Give us at least one. We only use it to reply to you.'}
        </span>
      </div>

      <fieldset>
        <legend className="field-label">Best way to reply</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {['Phone', 'Text message', 'Email'].map((option) => (
            <label key={option} className="choice">
              <input type="radio" name={`${id}-preferred`} value={option} checked={form.preferred === option} onChange={set('preferred')} />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      {isReferral && (
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-participant`} className="field-label">
              Participant's first name
            </label>
            <input
              id={`${id}-participant`}
              className="input-field"
              value={form.participantName}
              onChange={set('participantName')}
              aria-invalid={!!errors.participantName}
              aria-describedby={errors.participantName ? `${id}-participant-error` : undefined}
            />
            {errors.participantName && (
              <span id={`${id}-participant-error`} className="field-error">
                {errors.participantName}
              </span>
            )}
          </div>
          <div>
            <label htmlFor={`${id}-area`} className="field-label">
              Their suburb or area <span className="font-normal text-gray-600">(optional)</span>
            </label>
            <input id={`${id}-area`} className="input-field" value={form.area} onChange={set('area')} />
          </div>
        </div>
      )}

      {isReferral && servicesField}

      <div>
        <label htmlFor={`${id}-message`} className="field-label">
          {isReferral ? 'Anything we should know' : 'Your message'} <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <span id={`${id}-message-hint`} className="field-hint">
          A sentence or two is plenty. Please leave out detailed health information. We can talk about that in person.
        </span>
        <textarea
          id={`${id}-message`}
          rows={4}
          className="input-field"
          value={form.message}
          onChange={set('message')}
          aria-describedby={`${id}-message-hint`}
        />
      </div>

      {!isReferral && (
        <details className="accordion rounded-lg border border-gray-300 px-4 sm:px-5">
          <summary>
            <span>
              Add more detail <span className="font-normal text-gray-600">(optional)</span>
            </span>
          </summary>
          <div className="space-y-7 pb-5 pt-1">
            <p className="text-gray-700">None of this is needed to send your message. It just helps us prepare before we reply.</p>
            {roleField}
            {areaField}
            {supporterField}
            {servicesField}
          </div>
        </details>
      )}

      {isReferral && (
        <div>
          <label className="choice items-start">
            <input
              id={`${id}-consent`}
              type="checkbox"
              className="mt-0.5"
              checked={form.consent}
              onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
              aria-invalid={!!errors.consent}
            />
            <span>The participant, or the person who makes decisions with them, has agreed to me making this referral.</span>
          </label>
          {errors.consent && <span className="field-error">{errors.consent}</span>}
        </div>
      )}

      {/* Hidden from people; catches automated spam. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className="btn-primary flex-shrink-0 whitespace-nowrap px-8 text-lg" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : isReferral ? 'Send referral' : 'Send message'}
        </button>
        <p className="text-sm text-gray-600">
          We use your details only to reply to you. See our{' '}
          <Link to="/privacy-policy" className="link">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
