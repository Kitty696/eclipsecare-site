import { useState } from 'react';
import { Inbox } from 'lucide-react';
import { supabase, type Enquiry } from '../../lib/supabase';
import type { AdminData } from '../Admin';
import { EmptyState, ErrorNote, SectionTitle } from '../../components/account/ui';
import { formatDateTime } from '../../lib/portal';

const statusLabel: Record<Enquiry['status'], string> = { new: 'New', in_progress: 'In progress', done: 'Done' };
const statusBadge: Record<Enquiry['status'], string> = { new: 'badge-warning', in_progress: 'badge-primary', done: 'badge-success' };
const kindLabel: Record<Enquiry['kind'], string> = { enquiry: 'Enquiry', referral: 'Referral', feedback: 'Feedback' };

type Filter = Enquiry['status'] | 'all';

/** Messages, referrals and feedback sent through the forms on the public website. */
export default function AdminEnquiries({ data }: { data: AdminData }) {
  const [filter, setFilter] = useState<Filter>(data.enquiries.some((item) => item.status === 'new') ? 'new' : 'all');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState('');

  const setStatus = async (id: string, status: Enquiry['status']) => {
    setBusy(id);
    setProblem('');
    const { error } = await supabase.from('enquiries').update({ status }).eq('id', id);
    setBusy('');
    if (error) setProblem('We could not update that enquiry. Reload the page and try again.');
    else await data.refresh();
  };

  const filters: { key: Filter; label: string }[] = [
    { key: 'new', label: 'New' },
    { key: 'in_progress', label: 'In progress' },
    { key: 'done', label: 'Done' },
    { key: 'all', label: 'All' },
  ];
  const count = (key: Filter) => (key === 'all' ? data.enquiries.length : data.enquiries.filter((item) => item.status === key).length);
  const shown = filter === 'all' ? data.enquiries : data.enquiries.filter((item) => item.status === filter);

  return (
    <div data-tone="amber">
      <SectionTitle title="Website enquiries" intro="Messages, referrals and feedback sent through the forms on the website, newest first." />

      {problem && <ErrorNote className="mb-6">{problem}</ErrorNote>}

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Show">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={filter === item.key}
            onClick={() => setFilter(item.key)}
            className={`btn-quiet rounded-full border-2 ${
              filter === item.key ? 'border-primary-700 bg-primary-700 text-white' : 'border-gray-300 bg-white text-gray-900 hover:border-primary-700'
            }`}
          >
            {item.label} ({count(item.key)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<Inbox className="h-7 w-7" aria-hidden="true" />} title={filter === 'all' ? 'No enquiries yet' : `Nothing marked “${statusLabel[filter as Enquiry['status']].toLowerCase()}”`}>
          <p>New messages from the website will appear here.</p>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {shown.map((enquiry) => (
            <li key={enquiry.id} className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-xl font-bold text-gray-900">
                    {enquiry.name}
                    {enquiry.organisation ? `, ${enquiry.organisation}` : ''}
                  </h2>
                  <p className="mt-0.5 text-sm text-gray-600">
                    {kindLabel[enquiry.kind]}
                    {enquiry.role ? `, ${enquiry.role}` : ''}. Sent {formatDateTime(enquiry.created_at)}
                    {enquiry.page ? ` from ${enquiry.page}` : ''}.
                  </p>
                </div>
                <span className={`badge ${statusBadge[enquiry.status]}`}>{statusLabel[enquiry.status]}</span>
              </div>

              <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {enquiry.phone && (
                  <div>
                    <dt className="inline font-semibold text-gray-900">Phone: </dt>
                    <dd className="inline">
                      <a href={`tel:${enquiry.phone.replace(/\s/g, '')}`} className="link">
                        {enquiry.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {enquiry.email && (
                  <div>
                    <dt className="inline font-semibold text-gray-900">Email: </dt>
                    <dd className="inline">
                      <a href={`mailto:${enquiry.email}`} className="link">
                        {enquiry.email}
                      </a>
                    </dd>
                  </div>
                )}
                {enquiry.preferred_contact && (
                  <div>
                    <dt className="inline font-semibold text-gray-900">Reply by: </dt>
                    <dd className="inline">{enquiry.preferred_contact}</dd>
                  </div>
                )}
                {enquiry.area && (
                  <div>
                    <dt className="inline font-semibold text-gray-900">Area: </dt>
                    <dd className="inline">{enquiry.area}</dd>
                  </div>
                )}
                {enquiry.participant_name && (
                  <div>
                    <dt className="inline font-semibold text-gray-900">Participant: </dt>
                    <dd className="inline">
                      {enquiry.participant_name}
                      {enquiry.consent_confirmed ? ' (referrer confirmed consent)' : ''}
                    </dd>
                  </div>
                )}
                {enquiry.supporter && (
                  <div className="sm:col-span-2">
                    <dt className="inline font-semibold text-gray-900">Also include: </dt>
                    <dd className="inline">{enquiry.supporter}</dd>
                  </div>
                )}
                {enquiry.services?.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="inline font-semibold text-gray-900">Interested in: </dt>
                    <dd className="inline">{enquiry.services.join(', ')}</dd>
                  </div>
                )}
              </dl>

              {enquiry.message && <p className="mt-4 whitespace-pre-wrap rounded-lg bg-tone-50 p-4 text-gray-900">{enquiry.message}</p>}

              <div className="mt-4 flex flex-wrap gap-2">
                {enquiry.status !== 'in_progress' && (
                  <button type="button" className="btn-quiet bg-primary-700 text-white hover:bg-primary-800" disabled={busy === enquiry.id} onClick={() => setStatus(enquiry.id, 'in_progress')}>
                    Mark in progress
                  </button>
                )}
                {enquiry.status !== 'done' && (
                  <button type="button" className="btn-quiet border border-gray-300 bg-white text-gray-900 hover:bg-gray-100" disabled={busy === enquiry.id} onClick={() => setStatus(enquiry.id, 'done')}>
                    Mark done
                  </button>
                )}
                {enquiry.status === 'done' && (
                  <button type="button" className="btn-quiet border border-gray-300 bg-white text-gray-900 hover:bg-gray-100" disabled={busy === enquiry.id} onClick={() => setStatus(enquiry.id, 'new')}>
                    Reopen
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
