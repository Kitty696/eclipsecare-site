import { useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import type { Document } from '../../lib/supabase';
import type { AdminData } from '../Admin';
import { EmptyState, ErrorNote, SectionTitle } from '../../components/account/ui';
import { categoryLabel, formatDate, formatFileSize } from '../../lib/portal';
import { openDocument } from '../../lib/documents';

/** Every document participants have uploaded. */
export default function AdminDocuments({ data }: { data: AdminData }) {
  const [problem, setProblem] = useState('');

  const handleOpen = async (doc: Document) => {
    setProblem('');
    const failed = await openDocument(doc);
    if (failed) setProblem(failed);
  };

  return (
    <div data-tone="teal">
      <SectionTitle title="Documents" intro="Uploaded by participants from their portal, newest first." />

      {problem && <ErrorNote className="mb-6">{problem}</ErrorNote>}

      {data.documents.length === 0 ? (
        <EmptyState icon={<FileText className="h-7 w-7" aria-hidden="true" />} title="No documents yet" />
      ) : (
        <ul className="space-y-3">
          {data.documents.map((doc) => (
            <li key={doc.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <span className="icon-chip h-11 w-11">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 basis-56">
                <p className="break-words text-lg font-bold text-gray-900">{doc.file_name}</p>
                <p className="text-gray-800">
                  From <span className="font-semibold text-gray-900">{data.person(doc.user_id)?.full_name ?? 'Unknown participant'}</span>
                </p>
                {doc.description && <p className="mt-0.5 text-gray-700">{doc.description}</p>}
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                  <span className="rounded-full bg-tone-100 px-2.5 py-0.5 font-semibold text-tone-700">{categoryLabel(doc.category)}</span>
                  <span>Added {formatDate(doc.uploaded_at)}</span>
                  {doc.file_size > 0 && <span>{formatFileSize(doc.file_size)}</span>}
                </p>
              </div>
              <button type="button" className="btn-quiet border border-gray-300 text-gray-900 hover:bg-gray-100" onClick={() => handleOpen(doc)}>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open<span className="sr-only"> {doc.file_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
