import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink, FileText, Trash2, Upload } from 'lucide-react';
import { supabase, type Document } from '../../lib/supabase';
import { openDocument } from '../../lib/documents';
import type { PortalData } from '../Portal';
import { Card, ConfirmButton, EmptyState, ErrorNote, SectionTitle, SuccessNote } from '../../components/account/ui';
import { acceptedUploads, categoryLabel, documentCategories, formatDate, formatFileSize, friendlyError, maxUploadBytes } from '../../lib/portal';
import { site } from '../../config/site';

export default function PortalDocuments({ userId, data }: { userId: string; data: PortalData }) {
  const location = useLocation();
  const [adding, setAdding] = useState(location.hash === '#upload');
  const [notice, setNotice] = useState('');
  const [problem, setProblem] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (location.hash === '#upload') setAdding(true);
  }, [location.hash]);

  const handleOpen = async (doc: Document) => {
    setProblem('');
    const failed = await openDocument(doc);
    if (failed) setProblem(failed);
  };

  const handleDelete = async (doc: Document) => {
    setBusyId(doc.id);
    setProblem('');
    setNotice('');
    // Remove the file itself first, then its entry in the list.
    await supabase.storage.from('documents').remove([doc.file_path]);
    const { error } = await supabase.from('documents').delete().eq('id', doc.id);
    setBusyId('');
    if (error) {
      setProblem(friendlyError(error, 'We could not delete that document. Try again in a moment.'));
      return;
    }
    await data.refresh();
    setNotice(`“${doc.file_name}” has been deleted.`);
  };

  return (
    <div data-tone="teal">
      <SectionTitle
        title="Documents"
        intro="Keep your NDIS plan, reports and letters here. What you upload is shared with Eclipsecare so we can support you."
        action={
          !adding && (
            <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
              <Upload className="h-5 w-5" aria-hidden="true" />
              Upload a document
            </button>
          )
        }
      />

      {notice && <SuccessNote className="mb-6">{notice}</SuccessNote>}
      {problem && <ErrorNote className="mb-6">{problem}</ErrorNote>}

      {adding && (
        <UploadForm
          userId={userId}
          onCancel={() => setAdding(false)}
          onDone={async (name) => {
            await data.refresh();
            setAdding(false);
            setNotice(`“${name}” has been uploaded.`);
          }}
        />
      )}

      {data.documents.length === 0 ? (
        !adding && (
          <EmptyState icon={<FileText className="h-7 w-7" aria-hidden="true" />} title="No documents yet">
            <p>Upload your first document and it will appear here.</p>
          </EmptyState>
        )
      ) : (
        <ul className="space-y-3">
          {data.documents.map((doc) => (
            <li key={doc.id} className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
                <span className="icon-chip h-11 w-11">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="break-words text-lg font-bold text-gray-900">{doc.file_name}</p>
                  {doc.description && <p className="mt-0.5 text-gray-700">{doc.description}</p>}
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                    <span className="rounded-full bg-tone-100 px-2.5 py-0.5 font-semibold text-tone-700">{categoryLabel(doc.category)}</span>
                    <span>Added {formatDate(doc.uploaded_at)}</span>
                    {doc.file_size > 0 && <span>{formatFileSize(doc.file_size)}</span>}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="btn-quiet border border-gray-300 text-gray-900 hover:bg-gray-100" onClick={() => handleOpen(doc)}>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Open<span className="sr-only"> {doc.file_name}</span>
                  </button>
                  <ConfirmButton
                    label={
                      <>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Delete<span className="sr-only"> {doc.file_name}</span>
                      </>
                    }
                    question="Delete this document?"
                    confirmLabel="Yes, delete it"
                    busy={busyId === doc.id}
                    onConfirm={() => handleDelete(doc)}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-8 text-gray-700">
        Having trouble uploading? Email the document to{' '}
        <a href={site.emailHref} className="link">
          {site.email}
        </a>{' '}
        and we will add it for you.
      </p>
    </div>
  );
}

function UploadForm({ userId, onCancel, onDone }: { userId: string; onCancel: () => void; onDone: (fileName: string) => void | Promise<void> }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState('ndis_plan');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  useEffect(() => {
    fileRef.current?.focus();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Choose a file to upload.');
      return;
    }
    if (file.size > maxUploadBytes) {
      setError(`That file is ${formatFileSize(file.size)}. The largest we can take here is 10 MB. Email it to us instead.`);
      return;
    }

    setError('');
    setWorking(true);
    // Stored in the person's own folder, with a tidy file name.
    const safeName = file.name.replace(/[^\w.\- ]+/g, '_');
    const path = `${userId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage.from('documents').upload(path, file);
    if (uploadError) {
      setError(friendlyError(uploadError, 'We could not upload that file. Try again, or email it to us instead.'));
      setWorking(false);
      return;
    }

    const { error: saveError } = await supabase.from('documents').insert({
      user_id: userId,
      file_name: file.name,
      file_path: path,
      file_size: file.size,
      file_type: file.type || 'application/octet-stream',
      category,
      description: description.trim() || null,
    });
    if (saveError) {
      await supabase.storage.from('documents').remove([path]);
      setError(friendlyError(saveError, 'The file uploaded but we could not add it to your list. Try again.'));
      setWorking(false);
      return;
    }

    await onDone(file.name);
  };

  return (
    <Card id="upload" className="mb-8 border-t-4 border-t-tone-500">
      <h2 className="text-2xl font-bold text-gray-900">Upload a document</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        {error && <ErrorNote>{error}</ErrorNote>}

        <div>
          <label htmlFor={`${id}-file`} className="field-label">
            Choose a file
          </label>
          <span id={`${id}-file-hint`} className="field-hint">
            PDF, Word, Excel or a photo, up to 10 MB.
          </span>
          <input
            ref={fileRef}
            id={`${id}-file`}
            type="file"
            accept={acceptedUploads}
            aria-describedby={`${id}-file-hint`}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full rounded-lg border border-gray-400 bg-white text-gray-900 file:mr-4 file:min-h-[3rem] file:cursor-pointer file:border-0 file:bg-tone-100 file:px-5 file:font-semibold file:text-tone-900 hover:file:bg-tone-200"
          />
        </div>

        <div>
          <label htmlFor={`${id}-category`} className="field-label">
            What kind of document is it?
          </label>
          <select id={`${id}-category`} className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
            {documentCategories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${id}-description`} className="field-label">
            A note about it <span className="font-normal text-gray-600">(optional)</span>
          </label>
          <input
            id={`${id}-description`}
            type="text"
            className="input-field"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={200}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-primary" disabled={working}>
            {working ? 'Uploading…' : 'Upload'}
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={working}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}
