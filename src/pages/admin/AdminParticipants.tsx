import { useId, useState } from 'react';
import { Users } from 'lucide-react';
import type { AdminData } from '../Admin';
import { EmptyState, SectionTitle } from '../../components/account/ui';
import { formatDate } from '../../lib/portal';

/** Everyone who has a portal account, with the details they have entered. */
export default function AdminParticipants({ data }: { data: AdminData }) {
  const id = useId();
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const shown = term
    ? data.participants.filter((person) => [person.full_name, person.ndis_number, person.phone].some((value) => (value ?? '').toLowerCase().includes(term)))
    : data.participants;

  return (
    <div data-tone="blue">
      <SectionTitle title="Participants" intro="People with a portal account, and the details they have entered themselves." />

      <div className="mb-6 max-w-md">
        <label htmlFor={id} className="field-label">
          Find a participant
        </label>
        <span id={`${id}-hint`} className="field-hint">
          Search by name, NDIS number or phone
        </span>
        <input id={id} type="search" className="input-field" value={search} onChange={(e) => setSearch(e.target.value)} aria-describedby={`${id}-hint`} />
      </div>

      <p className="mb-4 text-gray-700" role="status">
        Showing {shown.length} of {data.participants.length}
      </p>

      {shown.length === 0 ? (
        <EmptyState icon={<Users className="h-7 w-7" aria-hidden="true" />} title={term ? 'No one matches that search' : 'No participant accounts yet'} />
      ) : (
        <ul className="space-y-3">
          {shown.map((person) => {
            const documents = data.documents.filter((doc) => doc.user_id === person.id).length;
            const open = data.requests.filter((request) => request.user_id === person.id && request.status !== 'resolved').length;
            return (
              <li key={person.id} className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h2 className="break-words text-xl font-bold text-gray-900">{person.full_name}</h2>
                  <p className="text-sm text-gray-600">Account created {formatDate(person.created_at)}</p>
                </div>
                <dl className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <dt className="text-sm font-semibold text-gray-600">Phone</dt>
                    <dd>
                      {person.phone ? (
                        <a href={`tel:${person.phone.replace(/\s/g, '')}`} className="link">
                          {person.phone}
                        </a>
                      ) : (
                        'Not given'
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-gray-600">NDIS number</dt>
                    <dd>{person.ndis_number || 'Not given'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-gray-600">Date of birth</dt>
                    <dd>{formatDate(person.date_of_birth) || 'Not given'}</dd>
                  </div>
                  <div className="sm:col-span-2 xl:col-span-1">
                    <dt className="text-sm font-semibold text-gray-600">Address</dt>
                    <dd className="whitespace-pre-line">{person.address || 'Not given'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-gray-600">Emergency contact</dt>
                    <dd>
                      {person.emergency_contact_name || 'Not given'}
                      {person.emergency_contact_phone && (
                        <>
                          ,{' '}
                          <a href={`tel:${person.emergency_contact_phone.replace(/\s/g, '')}`} className="link">
                            {person.emergency_contact_phone}
                          </a>
                        </>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-gray-600">In the portal</dt>
                    <dd>
                      {documents} {documents === 1 ? 'document' : 'documents'}, {open} open {open === 1 ? 'request' : 'requests'}
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
