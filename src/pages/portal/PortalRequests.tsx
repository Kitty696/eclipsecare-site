import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquareText, Plus } from 'lucide-react';
import { supabase, type SupportRequest } from '../../lib/supabase';
import type { PortalData } from '../Portal';
import { Card, EmptyState, ErrorNote, SectionTitle, SuccessNote } from '../../components/account/ui';
import { formatDate, friendlyError, requestStatus, urgencyLabel, urgencyOptions } from '../../lib/portal';
import { site } from '../../config/site';

export default function PortalRequests({ userId, data }: { userId: string; data: PortalData }) {
  const location = useLocation();
  const [writing, setWriting] = useState(location.hash === '#new');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (location.hash === '#new') setWriting(true);
  }, [location.hash]);

  return (
    <div data-tone="coral">
      <SectionTitle
        title="Requests"
        intro="Ask a question, tell us about a change, or ask for something to be done. We reply by phone or email."
        action={
          !writing && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setNotice('');
                setWriting(true);
              }}
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              New request
            </button>
          )
        }
      />

      {notice && <SuccessNote className="mb-6">{notice}</SuccessNote>}

      {writing && (
        <RequestForm
          userId={userId}
          onCancel={() => setWriting(false)}
          onDone={async () => {
            await data.refresh();
            setWriting(false);
            setNotice('We have your request. We will be in touch by phone or email.');
          }}
        />
      )}

      {data.requests.length === 0 ? (
        !writing && (
          <EmptyState icon={<MessageSquareText className="h-7 w-7" aria-hidden="true" />} title="No requests yet">
            <p>When you send us a request it will appear here, with how it is going.</p>
          </EmptyState>
        )
      ) : (
        <ul className="space-y-3">
          {data.requests.map((request) => (
            <RequestRow key={request.id} request={request} />
          ))}
        </ul>
      )}
    </div>
  );
}

function RequestRow({ request }: { request: SupportRequest }) {
  const status = requestStatus[request.status];
  return (
    <li className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h2 className="min-w-0 break-words text-lg font-bold text-gray-900">{request.subject}</h2>
        <span className={`badge ${status.badge}`}>{status.label}</span>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-gray-800">{request.message}</p>
      <p className="mt-3 text-sm text-gray-600">
        Sent {formatDate(request.created_at)}. Marked as: {urgencyLabel(request.priority).toLowerCase()}.
      </p>
    </li>
  );
}

function RequestForm({ userId, onCancel, onDone }: { userId: string; onCancel: () => void; onDone: () => void | Promise<void> }) {
  const id = useId();
  const subjectRef = useRef<HTMLInputElement>(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<SupportRequest['priority']>('medium');
  const [errors, setErrors] = useState<{ subject?: string; message?: string; form?: string }>({});
  const [working, setWorking] = useState(false);

  useEffect(() => {
    subjectRef.current?.focus();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!subject.trim()) next.subject = 'Tell us what it is about.';
    if (!message.trim()) next.message = 'Tell us what you need.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setWorking(true);
    const { error } = await supabase.from('support_requests').insert({
      user_id: userId,
      subject: subject.trim(),
      message: message.trim(),
      priority,
    });
    if (error) {
      setErrors({ form: friendlyError(error, 'We could not send your request. Try again, or call us instead.') });
      setWorking(false);
      return;
    }
    await onDone();
  };

  return (
    <Card id="new" className="mb-8 border-t-4 border-t-tone-500">
      <h2 className="text-2xl font-bold text-gray-900">New request</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        {errors.form && <ErrorNote>{errors.form}</ErrorNote>}

        <div>
          <label htmlFor={`${id}-subject`} className="field-label">
            What is it about?
          </label>
          <input
            ref={subjectRef}
            id={`${id}-subject`}
            type="text"
            className="input-field"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setErrors((current) => ({ ...current, subject: undefined }));
            }}
            maxLength={120}
            aria-invalid={errors.subject ? true : undefined}
            aria-describedby={errors.subject ? `${id}-subject-error` : undefined}
          />
          {errors.subject && (
            <span id={`${id}-subject-error`} className="field-error">
              {errors.subject}
            </span>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-message`} className="field-label">
            What do you need?
          </label>
          <textarea
            id={`${id}-message`}
            rows={5}
            className="input-field"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setErrors((current) => ({ ...current, message: undefined }));
            }}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? `${id}-message-error` : undefined}
          />
          {errors.message && (
            <span id={`${id}-message-error`} className="field-error">
              {errors.message}
            </span>
          )}
        </div>

        <fieldset>
          <legend className="field-label">How soon do you need it?</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {urgencyOptions.map((option) => (
              <label key={option.value} className="choice items-start">
                <input type="radio" name={`${id}-priority`} className="mt-1" checked={priority === option.value} onChange={() => setPriority(option.value)} />
                <span>
                  <span className="block">{option.label}</span>
                  <span className="block text-sm font-normal text-gray-600">{option.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="callout-urgent text-gray-900">
          If it cannot wait, call us on{' '}
          <a href={site.phoneHref} className="link">
            {site.phone}
          </a>
          . If someone’s life or safety is at risk, call <strong className="font-semibold">000</strong>.
        </p>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary" disabled={working}>
            {working ? 'Sending…' : 'Send request'}
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={working}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}
