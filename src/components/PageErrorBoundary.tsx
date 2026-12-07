import { Component, type ReactNode } from 'react';
import { site } from '../config/site';

/**
 * If a page fails to load, show a way forward instead of a blank screen.
 *
 * The usual causes are a dropped connection, or a tab that was left open while
 * the site was updated and is asking for a file that has since been replaced.
 * Reloading fixes both.
 */
export default class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="page-container py-16 lg:py-24" role="alert">
        <h1 className="text-4xl font-bold text-gray-900">This page did not load</h1>
        <p className="mt-4 max-w-measure text-lg text-gray-700">
          It may be a connection problem, or the website may have just been updated. Reloading the page usually fixes it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
          <a href={site.phoneHref} className="btn-secondary">
            Call {site.phone}
          </a>
        </div>
      </div>
    );
  }
}
