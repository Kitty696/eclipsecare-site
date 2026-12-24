import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Accessibility, Printer, Square, Volume2, X } from 'lucide-react';

const STORAGE_KEY = 'eclipsecare_access';

interface Settings {
  size: 0 | 1 | 2;
  contrast: boolean;
  links: boolean;
  spacing: boolean;
  still: boolean;
}

const defaults: Settings = { size: 0, contrast: false, links: false, spacing: false, still: false };

function load(): Settings {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return defaults;
  }
}

/** Puts the chosen settings on the page. The same logic runs early in index.html to avoid a flash. */
function apply(settings: Settings) {
  const root = document.documentElement.classList;
  root.toggle('fs-1', settings.size === 1);
  root.toggle('fs-2', settings.size === 2);
  root.toggle('hc', settings.contrast);
  root.toggle('ul', settings.links);
  root.toggle('sp', settings.spacing);
  root.toggle('nm', settings.still);
}

const sizes: { value: Settings['size']; label: string; className: string }[] = [
  { value: 0, label: 'Standard', className: 'text-base' },
  { value: 1, label: 'Large', className: 'text-lg' },
  { value: 2, label: 'Larger', className: 'text-xl' },
];

/**
 * Reading and display options, offered from the top of every page:
 * text size, contrast, link underlines, spacing, less movement, read aloud and print.
 * Choices are remembered on the visitor's device.
 */
export default function AccessibilityMenu() {
  const [open, setOpen] = React.useState(false);
  const [settings, setSettings] = React.useState<Settings>(load);
  const [speaking, setSpeaking] = React.useState(false);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  React.useEffect(() => {
    apply(settings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* Storage unavailable: the settings still apply for this visit. */
    }
  }, [settings]);

  const stop = React.useCallback(() => {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [canSpeak]);

  // Stop reading and close the panel when the page changes.
  React.useEffect(() => {
    stop();
    setOpen(false);
  }, [pathname, stop]);

  React.useEffect(() => () => stop(), [stop]);

  // While the page is being read aloud, Escape stops it from anywhere on the page.
  React.useEffect(() => {
    if (!speaking) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && stop();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [speaking, stop]);

  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | FocusEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);

  const listen = () => {
    if (!canSpeak) return;
    if (speaking) return stop();
    const main = document.getElementById('main');
    let text = main?.innerText ?? '';
    // Start at the page heading, not the "Home > ..." trail above it.
    const trail = main?.querySelector<HTMLElement>('nav[aria-label="Breadcrumb"]')?.innerText ?? '';
    if (trail && text.startsWith(trail)) text = text.slice(trail.length);
    // Read paragraph by paragraph: browsers cut off very long passages.
    const parts = text
      .split(/\n+/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    window.speechSynthesis.cancel();
    parts.forEach((part, index) => {
      const utterance = new SpeechSynthesisUtterance(part);
      utterance.lang = 'en-AU';
      utterance.rate = 0.95;
      if (index === parts.length - 1) utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    });
    setSpeaking(true);
    setOpen(false);
  };

  /** Closes the panel and puts keyboard focus back on the button that opened it. */
  const dismiss = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const toggle = (key: 'contrast' | 'links' | 'spacing' | 'still') => setSettings((s) => ({ ...s, [key]: !s[key] }));
  const changed = JSON.stringify(settings) !== JSON.stringify(defaults);

  return (
    <div ref={wrapRef} className="relative" onKeyDown={(e) => e.key === 'Escape' && open && dismiss()}>
      {speaking ? (
        <button type="button" onClick={stop} className="flex items-center gap-1.5 whitespace-nowrap rounded font-semibold text-accent-200 hover:text-white">
          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          Stop reading
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className="flex items-center gap-1.5 whitespace-nowrap rounded hover:text-white"
          aria-expanded={open}
          aria-controls="accessibility-panel"
          onClick={() => setOpen(!open)}
        >
          <Accessibility className="h-4 w-4" aria-hidden="true" />
          Accessibility
        </button>
      )}

      {open && (
        <div
          id="accessibility-panel"
          role="group"
          aria-label="Accessibility options"
          className="access-panel page-enter fixed inset-x-3 top-3 z-[60] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-xl bg-white p-5 text-base text-gray-900 shadow-2xl lg:absolute lg:inset-x-auto lg:right-0 lg:top-full lg:mt-2 lg:max-h-none lg:w-[22rem]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Make this site easier to use</h2>
            <button type="button" onClick={dismiss} className="rounded-lg p-2 text-gray-600 hover:bg-gray-100" aria-label="Close accessibility options">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <fieldset className="mt-4">
            <legend className="font-semibold">Text size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {sizes.map((size) => (
                <button
                  key={size.value}
                  type="button"
                  aria-pressed={settings.size === size.value}
                  onClick={() => setSettings((s) => ({ ...s, size: size.value }))}
                  className={`min-h-[3rem] flex-1 whitespace-nowrap rounded-lg border-2 px-3 font-semibold ${size.className} ${
                    settings.size === size.value ? 'border-primary-700 bg-primary-50 text-primary-900' : 'border-gray-300 hover:border-primary-700'
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </fieldset>

          <ul className="mt-4 space-y-2">
            {(
              [
                ['contrast', 'Higher contrast'],
                ['links', 'Underline all links'],
                ['spacing', 'More space between lines'],
                ['still', 'Less movement'],
              ] as const
            ).map(([key, label]) => (
              <li key={key}>
                <label className="choice">
                  <input type="checkbox" checked={settings[key]} onChange={() => toggle(key)} />
                  {label}
                </label>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2 [&>button]:flex-1">
            {canSpeak && (
              <button type="button" onClick={listen} className="btn-secondary px-3">
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                Listen
              </button>
            )}
            <button type="button" onClick={() => window.print()} className="btn-secondary px-3">
              <Printer className="h-5 w-5" aria-hidden="true" />
              Print
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-gray-200 pt-4">
            <Link to="/easy-read" className="link">
              Easy Read version
            </Link>
            <Link to="/accessibility" className="link">
              More help
            </Link>
            {changed && (
              <button type="button" onClick={() => setSettings(defaults)} className="font-semibold text-gray-700 underline">
                Reset
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
