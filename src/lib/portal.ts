/**
 * Wording and small helpers shared by the participant portal and the admin area.
 * The values on the left are what the database stores; do not change them.
 */
import type { AgreementAcceptance, SupportRequest } from './supabase';

export const documentCategories: { value: string; label: string }[] = [
  { value: 'ndis_plan', label: 'NDIS plan' },
  { value: 'report', label: 'Report or assessment' },
  { value: 'medical', label: 'Health or medical' },
  { value: 'invoice', label: 'Invoice or statement' },
  { value: 'general', label: 'General' },
  { value: 'other', label: 'Something else' },
];

export const categoryLabel = (value: string) => documentCategories.find((item) => item.value === value)?.label ?? 'General';

/** Files up to 10 MB, in the formats people usually have. */
export const maxUploadBytes = 10 * 1024 * 1024;
export const acceptedUploads = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.heic,.txt';

export const urgencyOptions: { value: SupportRequest['priority']; label: string; hint: string }[] = [
  { value: 'low', label: 'Not urgent', hint: 'Any time in the next week or two' },
  { value: 'medium', label: 'Soon', hint: 'In the next few days' },
  { value: 'high', label: 'Urgent', hint: 'Today or tomorrow' },
];

export const urgencyLabel = (value: string) => urgencyOptions.find((item) => item.value === value)?.label ?? 'Soon';

export const requestStatus: Record<SupportRequest['status'], { label: string; badge: string }> = {
  open: { label: 'Received', badge: 'badge-warning' },
  in_progress: { label: 'In progress', badge: 'badge-primary' },
  resolved: { label: 'Resolved', badge: 'badge-success' },
};

/** The things a participant is asked to read and confirm. */
export const acknowledgements: {
  type: AgreementAcceptance['agreement_type'];
  title: string;
  about: string;
  /** Where it can be read. Left out for the service agreement, which is personal to each participant. */
  link?: { to: string; label: string };
  confirm: string;
}[] = [
  {
    type: 'service_agreement',
    title: 'Your service agreement',
    about:
      'The agreement between you and Eclipsecare. It sets out your supports, what they cost and how to change or end them. We give you a copy when your supports are arranged. If you do not have yours, ask us for it before you confirm.',
    confirm: 'I have received and read my service agreement',
  },
  {
    type: 'privacy_policy',
    title: 'Privacy policy',
    about: 'How we collect, use, store and share your personal information, and how you can see or correct it.',
    link: { to: '/privacy-policy', label: 'Read the privacy policy' },
    confirm: 'I have read the privacy policy',
  },
  {
    type: 'code_of_conduct',
    title: 'Your rights and the NDIS Code of Conduct',
    about: 'What you can expect from us and from every NDIS worker, and what to do if something is not right.',
    link: { to: '/your-rights', label: 'Read about your rights' },
    confirm: 'I have read about my rights and the Code of Conduct',
  },
  {
    type: 'terms_of_service',
    title: 'Website terms',
    about: 'The terms that apply when you use this website and portal.',
    link: { to: '/terms-of-use', label: 'Read the website terms' },
    confirm: 'I have read the website terms',
  },
];

export const acknowledgementTitle = (type: string) => acknowledgements.find((item) => item.type === type)?.title ?? type;

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const firstName = (fullName: string | null | undefined) => (fullName ?? '').trim().split(/\s+/)[0] ?? '';

/** Turns a database or sign-in error into a sentence a person can act on. */
export function friendlyError(error: unknown, fallback: string): string {
  const message = (error as { message?: string } | null)?.message ?? '';
  if (/invalid login credentials/i.test(message)) return 'That email and password do not match. Check them and try again.';
  if (/email not confirmed/i.test(message)) return 'Your email address has not been confirmed yet. Open the email we sent you and follow the link, then sign in.';
  if (/already registered|already exists/i.test(message)) return 'There is already an account with that email address. Sign in instead, or reset your password.';
  if (/password should be at least|weak password/i.test(message)) return 'Choose a longer password, with at least 8 characters.';
  if (/rate limit|too many/i.test(message)) return 'Too many attempts. Wait a few minutes and try again.';
  if (/bucket not found/i.test(message)) return 'Document uploads are not switched on yet. Please email the document to us instead.';
  if (/failed to fetch|network|load failed/i.test(message)) return 'We could not reach the server. Check your connection and try again.';
  return fallback;
}
