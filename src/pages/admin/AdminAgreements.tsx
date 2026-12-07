import { Check, FileCheck2, Minus } from 'lucide-react';
import type { AdminData } from '../Admin';
import { EmptyState, SectionTitle } from '../../components/account/ui';
import { acknowledgements, formatDate } from '../../lib/portal';

/** Who has confirmed which agreement or policy in their portal, and when. */
export default function AdminAgreements({ data }: { data: AdminData }) {
  return (
    <div data-tone="plum">
      <SectionTitle
        title="Agreements"
        intro="What each participant has confirmed reading in their portal. This is a record of the tick in the portal, not a signed agreement."
      />

      {data.participants.length === 0 ? (
        <EmptyState icon={<FileCheck2 className="h-7 w-7" aria-hidden="true" />} title="No participant accounts yet" />
      ) : (
        <ul className="space-y-3">
          {data.participants.map((person) => {
            const theirs = data.agreements.filter((item) => item.user_id === person.id);
            const done = acknowledgements.filter((item) => theirs.some((entry) => entry.agreement_type === item.type)).length;
            return (
              <li key={person.id} className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h2 className="break-words text-xl font-bold text-gray-900">{person.full_name}</h2>
                  <p className={`font-semibold ${done === acknowledgements.length ? 'text-success-800' : 'text-gray-700'}`}>
                    {done} of {acknowledgements.length} confirmed
                  </p>
                </div>
                <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {acknowledgements.map((item) => {
                    const entry = theirs.find((candidate) => candidate.agreement_type === item.type);
                    return (
                      <li key={item.type} className="flex items-start gap-2.5">
                        {entry ? (
                          <Check className="mt-1 h-4 w-4 flex-shrink-0 text-success-600" aria-hidden="true" />
                        ) : (
                          <Minus className="mt-1 h-4 w-4 flex-shrink-0 text-gray-400" aria-hidden="true" />
                        )}
                        <span>
                          <span className="font-semibold text-gray-900">{item.title}</span>
                          <span className="block text-sm text-gray-600">{entry ? `Confirmed ${formatDate(entry.accepted_at)}` : 'Not confirmed yet'}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
