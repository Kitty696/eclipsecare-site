/** Small building blocks shared by the sign-in pages, the portal and the admin area. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

/** Shown while something is being fetched. */
export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-3 text-gray-700" role="status">
      <Loader2 className="h-6 w-6 animate-spin text-primary-700" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}

/** A message about something that went wrong (announced to screen readers straight away). */
export function ErrorNote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex gap-3 rounded-lg border-l-4 border-error-600 bg-error-50 p-4 text-error-900 ${className}`} role="alert">
      <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-error-700" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

/** A message confirming something worked. */
export function SuccessNote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex gap-3 rounded-lg border-l-4 border-success-600 bg-success-50 p-4 text-success-900 ${className}`} role="status">
      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-success-700" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

/** The heading at the top of each portal or admin section. */
export function SectionTitle({ title, intro, action }: { title: string; intro?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 md:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-measure text-lg text-gray-700">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

/** A white box. */
export function Card({ children, className = '', ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white p-5 sm:p-7 ${className}`} {...rest}>
      {children}
    </div>
  );
}

/** What an empty list says, with the next thing to do. */
export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-tone-200 bg-tone-50 px-6 py-10 text-center">
      <span className="icon-chip mx-auto h-14 w-14">{icon}</span>
      <p className="mt-4 text-xl font-bold text-gray-900">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-gray-700">{children}</div>}
    </div>
  );
}

/**
 * A button that asks "are you sure?" in place before doing something that
 * cannot be undone, instead of a pop-up.
 */
export function ConfirmButton({
  label,
  question,
  confirmLabel,
  onConfirm,
  busy = false,
}: {
  label: ReactNode;
  question: string;
  confirmLabel: string;
  onConfirm: () => void | Promise<void>;
  busy?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  const yesRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (asking) yesRef.current?.focus();
  }, [asking]);

  if (!asking) {
    return (
      <button type="button" className="btn-quiet text-error-700 hover:bg-error-50" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-error-50 p-2" role="group" aria-label={question}>
      <span className="px-2 font-semibold text-error-900">{question}</span>
      <button ref={yesRef} type="button" className="btn-quiet bg-error-700 text-white hover:bg-error-800" disabled={busy} onClick={() => onConfirm()}>
        {busy ? 'Working…' : confirmLabel}
      </button>
      <button type="button" className="btn-quiet bg-white text-gray-900 hover:bg-gray-100" onClick={() => setAsking(false)}>
        Cancel
      </button>
    </div>
  );
}
