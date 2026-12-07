import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { AdminData } from '../Admin';
import { SectionTitle } from '../../components/account/ui';
import { formatDateTime } from '../../lib/portal';

export default function AdminOverview({ data }: { data: AdminData }) {
  const newEnquiries = data.enquiries.filter((item) => item.status === 'new');
  const openRequests = data.requests.filter((item) => item.status === 'open');
  const inProgress = data.requests.filter((item) => item.status === 'in_progress').length;

  const tiles = [
    { to: '/admin/enquiries', tone: 'amber', number: newEnquiries.length, label: newEnquiries.length === 1 ? 'new website enquiry' : 'new website enquiries' },
    { to: '/admin/requests', tone: 'coral', number: openRequests.length, label: openRequests.length === 1 ? 'request waiting' : 'requests waiting', note: `${inProgress} in progress` },
    { to: '/admin/participants', tone: 'blue', number: data.participants.length, label: data.participants.length === 1 ? 'participant account' : 'participant accounts' },
    { to: '/admin/documents', tone: 'teal', number: data.documents.length, label: data.documents.length === 1 ? 'document' : 'documents' },
  ] as const;

  const latest = [
    ...newEnquiries.map((item) => ({ key: `e-${item.id}`, when: item.created_at, to: '/admin/enquiries', text: `Website ${item.kind} from ${item.name}` })),
    ...openRequests.map((item) => ({
      key: `r-${item.id}`,
      when: item.created_at,
      to: '/admin/requests',
      text: `Request from ${data.person(item.user_id)?.full_name ?? 'a participant'}: ${item.subject}`,
    })),
  ]
    .sort((a, b) => b.when.localeCompare(a.when))
    .slice(0, 6);

  return (
    <>
      <SectionTitle title="Overview" intro="What has come in and what is waiting for a reply." />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <li key={tile.to} data-tone={tile.tone}>
            <Link to={tile.to} className="group flex h-full flex-col rounded-xl border border-t-4 border-gray-200 border-t-tone-500 bg-white p-5 transition-colors duration-150 hover:border-tone-600 hover:bg-tone-50">
              <span className="text-4xl font-bold text-gray-900">{tile.number}</span>
              <span className="mt-1 font-semibold text-gray-800">{tile.label}</span>
              {'note' in tile && <span className="mt-0.5 text-sm text-gray-600">{tile.note}</span>}
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-tone-700">
                Open
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-10" aria-labelledby="waiting-heading">
        <h2 id="waiting-heading" className="text-2xl font-bold text-gray-900">
          Waiting for a reply
        </h2>
        {latest.length === 0 ? (
          <p className="mt-4 rounded-xl bg-white p-5 text-gray-700">Nothing is waiting. New enquiries and requests will show here.</p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
            {latest.map((item) => (
              <li key={item.key}>
                <Link to={item.to} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-gray-50">
                  <span className="min-w-0 break-words font-semibold text-gray-900">{item.text}</span>
                  <span className="text-sm text-gray-600">{formatDateTime(item.when)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-10 max-w-measure rounded-xl border-l-4 border-primary-600 bg-white p-5 text-gray-800">
        This area shows participants’ personal information. Open only what you need for your work, and sign out when you finish, especially on a
        shared computer.
      </p>
    </>
  );
}
