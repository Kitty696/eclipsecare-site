import { canonicalUrl, getPageMeta } from '../config/pages';

function setMeta(selector: string, value: string) {
  document.head.querySelector(selector)?.setAttribute('content', value);
}

/**
 * Updates the tab title and the page's search details when the visitor moves
 * to another page. (On first load they are already in the page's HTML.)
 */
export function applyPageMeta(pathname: string) {
  const meta = getPageMeta(pathname);
  const url = canonicalUrl(pathname);

  document.title = meta.title;
  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[name="robots"]', meta.index ? 'index, follow' : 'noindex');
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.description);
  setMeta('meta[property="og:url"]', url);
  document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
}
