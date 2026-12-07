import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, MessageSquareText, Upload, UserRound } from 'lucide-react';
import type { Profile } from '../../lib/supabase';
import type { PortalData } from '../Portal';
import { Card } from '../../components/account/ui';
import { acknowledgements, categoryLabel, firstName, formatDate, requestStatus } from '../../lib/portal';

/** The first screen after signing in: what needs doing, the usual jobs, and what is new. */
export default function PortalHome({ profile, data }: { profile: Profile; data: PortalData }) {
  const toConfirm = acknowledgements.filter((item) => !data.agreements.some((done) => done.agreement_type === item.type));
  const missingDetails = !profile.phone || !profile.emergency_contact_name || !profile.emergency_contact_phone;
  const openRequests = data.requests.filter((request) => request.status !== 'resolved');

  const todo: { to: string; text: string }[] = [];
  if (toConfirm.length > 0) {
    todo.push({
      to: '/portal/agreements',
      text: toConfirm.length === 1 ? `Read and confirm: ${toConfirm[0].title.toLowerCase()}` : `Read and confirm ${toConfirm.length} agreements and policies`,
    });
  }
  if (missingDetails) todo.push({ to: '/portal/details', text: 'Add your phone number and an emergency contact' });

  const jobs = [
    { to: '/portal/documents#upload', tone: 'teal', icon: Upload, title: 'Upload a document', text: 'Your plan, a report or a letter.' },
    { to: '/portal/requests#new', tone: 'coral', icon: MessageSquareText, title: 'Send us a request', text: 'Ask a question or tell us about a change.' },
    { to: '/portal/details', tone: 'blue', icon: UserRound, title: 'Update my details', text: 'Phone, address and emergency contact.' },
  ] as const;

  return (
    <>
      <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">Hello, {firstName(profile.full_name) || 'there'}</h1>
      <p className="mt-3 max-w-measure text-lg text-gray-700">This is your Eclipsecare portal. Everything here is yours to see and change.</p>

      <section className="mt-8" aria-labelledby="todo-heading">
        {todo.length > 0 ? (
          <div data-tone="amber" className="rounded-xl border-l-4 border-tone-500 bg-tone-50 p-5 sm:p-6">
            <h2 id="todo-heading" className="text-xl font-bold text-gray-900">
              {todo.length === 1 ? 'One thing to do' : `${todo.length} things to do`}
            </h2>
            <ul className="mt-3 space-y-2">
              {todo.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="inline-flex items-center gap-2 text-lg font-semibold text-gray-900 underline decoration-tone-500 decoration-2 hover:decoration-gray-900">
                    {item.text}
                    <ArrowRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div data-tone="green" className="flex items-center gap-3 rounded-xl bg-tone-50 p-5">
            <CheckCircle2 className="h-6 w-6 flex-shrink-0 text-tone-600" aria-hidden="true" />
            <h2 id="todo-heading" className="text-lg font-semibold text-gray-900">
              You are up to date. There is nothing you need to do.
            </h2>
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="jobs-heading">
        <h2 id="jobs-heading" className="text-2xl font-bold text-gray-900">
          What would you like to do?
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {jobs.map((job) => (
            <li key={job.to} data-tone={job.tone}>
              <Link
                to={job.to}
                className="group flex h-full flex-col rounded-xl border border-t-4 border-gray-200 border-t-tone-500 bg-white p-5 transition-colors duration-150 hover:border-tone-600 hover:bg-tone-50"
              >
                <span className="icon-chip h-12 w-12">
                  <job.icon className="h-6 w-6" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <span className="mt-4 text-xl font-bold text-gray-900">{job.title}</span>
                <span className="mt-1 text-gray-700">{job.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        <Card data-tone="teal" aria-labelledby="recent-docs-heading" role="region">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="recent-docs-heading" className="text-xl font-bold text-gray-900">
              Latest documents
            </h2>
            <Link to="/portal/documents" className="link whitespace-nowrap">
              See all
            </Link>
          </div>
          {data.documents.length === 0 ? (
            <p className="mt-4 text-gray-700">You have not uploaded anything yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-200">
              {data.documents.slice(0, 3).map((doc) => (
                <li key={doc.id} className="flex items-center gap-3 py-3">
                  <span className="icon-chip h-10 w-10">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">{doc.file_name}</p>
                    <p className="text-sm text-gray-600">
                      {categoryLabel(doc.category)}, added {formatDate(doc.uploaded_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card data-tone="coral" aria-labelledby="open-requests-heading" role="region">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="open-requests-heading" className="text-xl font-bold text-gray-900">
              Requests we are working on
            </h2>
            <Link to="/portal/requests" className="link whitespace-nowrap">
              See all
            </Link>
          </div>
          {openRequests.length === 0 ? (
            <p className="mt-4 text-gray-700">You have no open requests.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-200">
              {openRequests.slice(0, 3).map((request) => (
                <li key={request.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900">{request.subject}</p>
                    <p className="text-sm text-gray-600">Sent {formatDate(request.created_at)}</p>
                  </div>
                  <span className={`badge ${requestStatus[request.status].badge}`}>{requestStatus[request.status].label}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
