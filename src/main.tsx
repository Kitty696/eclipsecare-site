import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

// A password-reset link carries its key after the "#". If the email service sent
// the person to the home page instead of the reset page, pass them along.
if (/[#&]type=recovery\b/.test(window.location.hash) && window.location.pathname !== '/reset-password') {
  window.location.replace(`/reset-password${window.location.hash}`);
}

const container = document.getElementById('root')!;

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Public pages are pre-built as HTML when the site is published. If this page
// arrived that way, attach to what is already on screen; otherwise draw it now.
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
