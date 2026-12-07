import { useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { supabase, type SupportRequest } from '../../lib/supabase';
import type { AdminData } from '../Admin';
import { EmptyState, ErrorNote, SectionTitle } from '../../components/account/ui';
import { formatDateTime, requestStatus, urgencyLabel } from '../../lib/portal';

type Filter = 'waiting' | 'resolved' | 'all';

/** Requests participants have sent from their portal. */
export default function AdminRequests({ data }: { data: AdminData }) {
  const [filter, setFilter] = useState<Filter>('waiting');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState('');

  const setStatus = async (id: string, status: SupportRequest['status']) => {
    setBusy(id);
    setProblem('');
    const { error } = await supabase.from('support_requests').update({ status }).eq('id', id);
    setBusy('');
    if (error) setProblem('We could not update that request. Reload the page and try again.');
    else await data.refresh();
  };

  const waiting = data.requests.filter((item) => item.status !== 'resolved');
  const resolved = data.requests.filter((item) => item.status === 'resolved');
  const shown = filter === 'waiting' ? waiting : filter === 'resolved' ? resolved : data.requests;
  // Urgent ones first, then oldest first, so nothing sits unanswered.
  const order = { high: 0, medium: 1, low: 2 } as const;
  const sorted = filter === 'waiting' ? [...shown].sort((a, b) => order[a.priority] - order[b.priority] || a.created_at.localeCompare(b.created_at)) : shown;

  const filters: { key: Filter; label: string }[] = [
    { key: 'waiting', label: `Waiting (${waiting.length})` },
    { key: 'resolved', label: `Resolved (${resolved.length})` },
    { key: 'all', label: `All (${data.requests.length})` },
  ];

  return (
    <div data-tone="coral">
      <SectionTitle title="Requests" intro="Sent by participants from their portal. Reply by phone or email, then mark the request resolved." />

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
            {item.label}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <EmptyState icon={<MessageSquareText className="h-7 w-7" aria-hidden="true" />} title={filter === 'waiting' ? 'Nothing is waiting' : 'No requests here'} />
      ) : (
        <ul className="space-y-4">
          {sorted.map((request) => {
            const person = data.person(request.user_id);
            const status = requestStatus[request.status];
            return (
              <li key={request.id} className={`rounded-xl border bg-white p-5 sm:p-6 ${request.priority === 'high' && request.status !== 'resolved' ? 'border-l-4 border-gray-200 border-l-error-600' : 'border-gray-200'}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-xl font-bold text-gray-900">{request.subject}</h2>
                    <p className="mt-0.5 text-sm text-gray-600">
                      From <span className="font-semibold text-gray-900">{person?.full_name ?? 'Unknown participant'}</span>
                      {person?.phone && (
                        <>
                          ,{' '}
                          <a href={`tel:${person.phone.replace(/\s/g, '')}`} className="link">
                            {person.phone}
                          </a>
                        </>
                      )}
                      . Sent {formatDateTime(request.created_at)}.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {request.status !== 'resolved' && <span className={`badge ${request.priority === 'high' ? 'badge-error' : 'bg-gray-100 text-gray-800'}`}>{urgencyLabel(request.priority)}</span>}
                    <span className={`badge ${status.badge}`}>{status.label}</span>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap rounded-lg bg-tone-50 p-4 text-gray-900">{request.message}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {request.status === 'open' && (
                    <button type="button" className="btn-quiet bg-primary-700 text-white hover:bg-primary-800" disabled={busy === request.id} onClick={() => setStatus(request.id, 'in_progress')}>
                      Mark in progress
                    </button>
                  )}
                  {request.status !== 'resolved' && (
                    <button type="button" className="btn-quiet border border-gray-300 bg-white text-gray-900 hover:bg-gray-100" disabled={busy === request.id} onClick={() => setStatus(request.id, 'resolved')}>
                      Mark resolved
                    </button>
                  )}
                  {request.status === 'resolved' && (
                    <button type="button" className="btn-quiet border border-gray-300 bg-white text-gray-900 hover:bg-gray-100" disabled={busy === request.id} onClick={() => setStatus(request.id, 'open')}>
                      Reopen
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
