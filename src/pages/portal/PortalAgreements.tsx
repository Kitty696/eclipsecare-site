import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PortalData } from '../Portal';
import { ErrorNote, SectionTitle } from '../../components/account/ui';
import { acknowledgements, formatDate, friendlyError } from '../../lib/portal';

/** Documents the participant is asked to read, with a record of when they confirmed each one. */
export default function PortalAgreements({ userId, data }: { userId: string; data: PortalData }) {
  const [busy, setBusy] = useState('');
  const [problem, setProblem] = useState('');

  const confirm = async (type: string) => {
    setBusy(type);
    setProblem('');
    const { error } = await supabase.from('agreement_acceptances').insert({ user_id: userId, agreement_type: type, version: '1.0' });
    setBusy('');
    if (error) {
      setProblem(friendlyError(error, 'We could not record that. Try again in a moment.'));
      return;
    }
    await data.refresh();
  };

  return (
    <div data-tone="plum">
      <SectionTitle
        title="Agreements and policies"
        intro="Read each one, then confirm that you have. Confirming does not change your supports, and you can read any of them again whenever you like."
      />

      {problem && <ErrorNote className="mb-6">{problem}</ErrorNote>}

      <ul className="space-y-4">
        {acknowledgements.map((item) => {
          const done = data.agreements.find((entry) => entry.agreement_type === item.type);
          return (
            <li key={item.type} className={`rounded-xl border bg-white p-5 sm:p-6 ${done ? 'border-gray-200' : 'border-t-4 border-gray-200 border-t-tone-500'}`}>
              <h2 className="text-xl font-bold text-gray-900">{item.title}</h2>
              <p className="mt-2 max-w-measure text-gray-700">{item.about}</p>
              {item.link && (
                <p className="mt-3">
                  <Link to={item.link.to} className="link">
                    {item.link.label}
                  </Link>
                </p>
              )}
              <div className="mt-5">
                {done ? (
                  <p className="flex items-center gap-2 font-semibold text-success-800">
                    <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-success-600" aria-hidden="true" />
                    You confirmed this on {formatDate(done.accepted_at)}
                  </p>
                ) : (
                  <button type="button" className="btn-primary" disabled={busy === item.type} onClick={() => confirm(item.type)}>
                    {busy === item.type ? 'Saving…' : item.confirm}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 max-w-measure text-gray-700">
        Not sure about something in one of these? Ask us before you confirm. You can also ask someone you trust, or an independent advocate, to
        go through them with you.
      </p>
    </div>
  );
}
