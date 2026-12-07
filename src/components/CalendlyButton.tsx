import React from 'react';
import { site } from '../config/site';

interface CalendlyButtonProps {
  url?: string;
  children: React.ReactNode;
  className?: string;
}

const WIDGET_JS = 'https://assets.calendly.com/assets/external/widget.js';
const WIDGET_CSS = 'https://assets.calendly.com/assets/external/widget.css';

let widgetLoading: Promise<void> | null = null;

/**
 * Loads the Calendly booking widget the first time someone asks to book,
 * so the third-party script is not downloaded on every page view.
 */
function loadCalendly(): Promise<void> {
  if (window.Calendly) return Promise.resolve();
  if (!widgetLoading) {
    widgetLoading = new Promise<void>((resolve, reject) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = WIDGET_CSS;
      document.head.appendChild(css);

      const script = document.createElement('script');
      script.src = WIDGET_JS;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        widgetLoading = null;
        reject(new Error('Calendly failed to load'));
      };
      document.head.appendChild(script);
    });
  }
  return widgetLoading;
}

/** Opens the consultation booking calendar. Falls back to a new tab if the widget is blocked. */
const CalendlyButton: React.FC<CalendlyButtonProps> = ({ url = site.bookingUrl, children, className = 'btn-primary' }) => {
  const handleClick = async () => {
    try {
      await loadCalendly();
      window.Calendly?.initPopupWidget({ url });
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
};

export default CalendlyButton;

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget: (options: { url: string }) => void;
    };
  }
}
