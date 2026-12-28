/**
 * Used only while the site is being built (see prerender.plugin.ts).
 *
 * It draws each public page to plain HTML ahead of time, so visitors see the
 * page as soon as it downloads instead of waiting for the scripts to run.
 */
import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Writable } from 'node:stream';
import App from './App';

export { accountPages, breadcrumbs, canonicalUrl, getPageMeta, publicPaths, structuredData } from './config/pages';
export { site } from './config/site';
export { redirects } from './config/redirects';

export function render(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _encoding, done) {
        html += chunk.toString();
        done();
      },
      final(done) {
        resolve(html);
        done();
      },
    });

    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      </StrictMode>,
      {
        // Wait until every part of the page, including parts loaded on demand, is ready.
        onAllReady() {
          pipe(sink);
        },
        onShellError: reject,
        onError: reject,
      }
    );
  });
}
