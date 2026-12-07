import { useId, useState, type ReactNode } from 'react';
import { Eye, EyeOff, FileText, MessageSquareText, UserRound } from 'lucide-react';

const uses = [
  { tone: 'teal', icon: FileText, title: 'Keep your documents together', text: 'Upload your plan, reports and letters, and open them whenever you need them.' },
  { tone: 'coral', icon: MessageSquareText, title: 'Ask us for something', text: 'Send a request or a question without waiting on the phone.' },
  { tone: 'blue', icon: UserRound, title: 'Keep your details current', text: 'Update your phone number, address and emergency contact yourself.' },
] as const;

/** The layout shared by the sign-in pages: the form in a card, with what the portal is for beside it. */
export default function AuthCard({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="page-container py-10 lg:py-16">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-16">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-9">
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {intro && <p className="mt-3 text-lg text-gray-700">{intro}</p>}
          <div className="mt-7">{children}</div>
        </div>

        <aside aria-label="What the portal is for" className="lg:pt-4">
          <h2 className="text-xl font-bold text-gray-900">What you can do in the portal</h2>
          <ul className="mt-6 space-y-6">
            {uses.map((item) => (
              <li key={item.title} data-tone={item.tone} className="flex gap-4">
                <span className="icon-chip h-12 w-12">
                  <item.icon className="h-6 w-6" aria-hidden="true" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-bold text-gray-900">{item.title}</p>
                  <p className="mt-0.5 text-gray-700">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-gray-200 pt-6 text-gray-700">
            The portal is for Eclipsecare participants and the people who help them. It is never the place for something urgent: call us, or
            in an emergency call 000.
          </p>
        </aside>
      </div>
    </div>
  );
}

/** A password box with a "Show" button, so people can check what they typed. */
export function PasswordField({
  label,
  hint,
  value,
  onChange,
  autoComplete,
  error,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: 'current-password' | 'new-password';
  error?: string;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {hint && (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      {/* On a narrow screen or at a large text size the Show button drops below, so the box stays wide enough to type in. */}
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          className="input-field min-w-[11rem] flex-1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined}
        />
        <button
          type="button"
          className="btn-quiet min-h-[3rem] shrink-0 border border-gray-400 bg-white text-gray-900 hover:bg-gray-100"
          onClick={() => setShown((current) => !current)}
          aria-pressed={shown}
          aria-label={shown ? 'Hide password' : 'Show password'}
        >
          {shown ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
          <span aria-hidden="true">{shown ? 'Hide' : 'Show'}</span>
        </button>
      </div>
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
