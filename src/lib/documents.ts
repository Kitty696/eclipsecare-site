import { supabase, type Document } from './supabase';
import { friendlyError } from './portal';

/** Opens a stored file in a new tab, using a link that only works for a minute. */
export async function openDocument(doc: Document): Promise<string | null> {
  const { data, error } = await supabase.storage.from('documents').createSignedUrl(doc.file_path, 60);
  if (error || !data?.signedUrl) return friendlyError(error, 'We could not open that document. Try again in a moment.');
  window.open(data.signedUrl, '_blank', 'noopener');
  return null;
}
