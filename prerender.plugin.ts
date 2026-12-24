/**
 * Build step: turns every public page into ready-made HTML.
 *
 * Without this, a visitor downloads an empty page and waits for the scripts
 * to draw it. With it, the words and layout arrive in the first download, so
 * pages show sooner (most noticeably on older phones and slow connections),
 * nothing jumps around while loading, and search engines and link previews
 * see each page's own title and description.
 *
 * It also writes 404.html, and an empty page for each sign-in, portal and admin
 * address, because the host answers "not found" for any address without a file.
 *
 * It runs automatically at the end of `vite build`. If anything here fails the
 * build fails too, so a half-finished site is never published.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

interface ServerEntry {
  render: (path: string) => Promise<string>;
  publicPaths: string[];
  getPageMeta: (path: string) => { title: string; description: string; index: boolean; module?: string; updated?: string };
  canonicalUrl: (path: string) => string;
  breadcrumbs: (path: string) => { name: string; url: string }[];
  structuredData: (path: string) => object[];
  accountPages: Record<string, string>;
  site: { url: string };
  redirects: [from: string, to: string][];
}

type Manifest = Record<string, { file: string; imports?: string[]; css?: string[] }>;

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Swaps the value of one attribute on the first tag that matches `tag`. */
function setAttribute(html: string, tag: RegExp, attribute: string, value: string): string {
  return html.replace(tag, (found) => found.replace(new RegExp(`${attribute}="[^"]*"`), `${attribute}="${escapeHtml(value)}"`));
}

/**
 * If the host hands this file to a different address (its catch-all for pages
 * that are not pre-built), empty it at once so the right page is drawn instead.
 */
const guard =
  "<script>(function(){var r=document.getElementById('root'),p=location.pathname.replace(/\\/+$/,'')||'/';if(r.getAttribute('data-page')!==p)r.innerHTML=''})()</script>";

/**
 * "Page not found" is one file shown at any address. Its content is right for all
 * of them except the signed-in area, which draws (or redirects) itself.
 */
const notFoundGuard =
  "<script>if(/^\\/(portal|admin)\\//.test(location.pathname))document.getElementById('root').innerHTML=''</script>";

/** Gives up on a step that never finishes, so a publish can never hang here. */
function withTimeout<T>(task: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([task, limit]).finally(() => clearTimeout(timer));
}

export default function prerender(): Plugin {
  let root = process.cwd();
  let outDir = path.resolve(root, 'dist');
  let skip = false;

  return {
    name: 'eclipsecare-prerender',
    apply: 'build',

    config() {
      // A list of which script belongs to which page, so each page can ask for its own early.
      return { build: { manifest: true } };
    },

    configResolved(config) {
      root = config.root;
      outDir = path.resolve(root, config.build.outDir);
      skip = Boolean(config.build.ssr);
    },

    async closeBundle() {
      if (skip) return;
      const work = path.join(root, 'node_modules', '.eclipsecare-prerender');

      try {
        const indexFile = path.join(outDir, 'index.html');
        let template = fs.readFileSync(indexFile, 'utf8');

        // Ask for the typeface straight away, so text appears in it sooner.
        const font = fs.readdirSync(path.join(outDir, 'assets')).find((name) => /^lexend-latin-wght-normal-.*\.woff2$/.test(name));
        if (font && !template.includes(font)) {
          template = template.replace(
            '</title>',
            `</title>\n    <link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`
          );
          fs.writeFileSync(indexFile, template);
        }

        // Build a copy of the site that can run here, outside a browser.
        await build({
          configFile: false,
          root,
          logLevel: 'error',
          publicDir: false,
          plugins: [react()],
          // React and the router are used from node_modules as they are, so there is
          // only ever one copy of each; the icon set has to be bundled to load here.
          ssr: { noExternal: ['lucide-react'] },
          build: {
            ssr: path.join(root, 'src', 'entry-server.tsx'),
            outDir: work,
            emptyOutDir: true,
            rollupOptions: { output: { entryFileNames: 'entry-server.mjs', chunkFileNames: '[name]-[hash].mjs' } },
          },
        });
        const server: ServerEntry = await import(`${pathToFileURL(path.join(work, 'entry-server.mjs')).href}?t=${Date.now()}`);

        const manifestFile = path.join(outDir, '.vite', 'manifest.json');
        const manifest: Manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

        /** The page's own script and anything it needs, so the browser fetches them alongside the HTML. */
        const scriptsFor = (module?: string): string[] => {
          const seen = new Set<string>();
          const visit = (key: string) => {
            const entry = manifest[key];
            if (!entry || seen.has(entry.file)) return;
            seen.add(entry.file);
            (entry.imports ?? []).forEach(visit);
          };
          if (module) visit(`src/pages/${module}.tsx`);
          const main = manifest['index.html']?.file;
          return [...seen].filter((file) => file !== main && !template.includes(file));
        };

        if (!template.includes('<div id="root"></div>')) throw new Error('index.html has no empty <div id="root"></div> to fill');

        /** The template with one page's own title and descriptions. */
        const withMeta = (route: string): string => {
          const meta = server.getPageMeta(route);
          let html = template.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
          html = setAttribute(html, /<meta\s+name="description"[^>]*>/, 'content', meta.description);
          html = setAttribute(html, /<meta\s+property="og:title"[^>]*>/, 'content', meta.title);
          html = setAttribute(html, /<meta\s+property="og:description"[^>]*>/, 'content', meta.description);
          if (meta.index) {
            const url = server.canonicalUrl(route);
            html = setAttribute(html, /<meta\s+property="og:url"[^>]*>/, 'content', url);
            html = setAttribute(html, /<link\s+rel="canonical"[^>]*>/, 'href', url);
          } else {
            html = setAttribute(html, /<meta\s+name="robots"[^>]*>/, 'content', 'noindex');
            html = html.replace(/\s*<link\s+rel="canonical"[^>]*>/, '').replace(/\s*<meta\s+property="og:url"[^>]*>/, '');
          }
          return html;
        };

        const pages: { file: string; html: string }[] = [];
        for (const route of server.publicPaths) {
          const meta = server.getPageMeta(route);
          const body = await withTimeout(server.render(route), 30000, `drawing ${route} took too long`);
          let html = withMeta(route);

          const head: string[] = scriptsFor(meta.module).map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`);
          const trail = server.breadcrumbs(route);
          if (trail.length > 1) {
            head.push(
              `<script type="application/ld+json">${JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: trail.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })),
              }).replace(/</g, '\\u003c')}</script>`
            );
          }
          for (const facts of server.structuredData(route)) {
            head.push(`<script type="application/ld+json">${JSON.stringify(facts).replace(/</g, '\\u003c')}</script>`);
          }
          if (head.length) html = html.replace('</head>', `  ${head.join('\n    ')}\n  </head>`);

          html = html.replace('<div id="root"></div>', `<div id="root" data-page="${route}">${body}</div>${guard}`);

          // "/services" is written as services.html, which hosts serve at /services.
          pages.push({ file: route === '/' ? 'index.html' : `${route.slice(1)}.html`, html });
        }

        // The sign-in, portal and admin pages draw themselves in the browser, but each
        // address needs a file so the host can answer it.
        for (const route of Object.keys(server.accountPages)) {
          pages.push({ file: `${route.slice(1)}.html`, html: withMeta(route) });
        }

        const missing = await withTimeout(server.render('/404'), 30000, 'drawing the not-found page took too long');
        pages.push({
          file: '404.html',
          html: withMeta('/404').replace('<div id="root"></div>', `<div id="root">${missing}</div>${notFoundGuard}`),
        });

        // Nothing is written until every page has been drawn without error.
        for (const page of pages) {
          const target = path.join(outDir, page.file);
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.writeFileSync(target, page.html);
        }

        fs.writeFileSync(
          path.join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${server.publicPaths
            .map((route) => {
              // A date only where the page has a real one: search engines ignore dates that change on every build.
              const { updated } = server.getPageMeta(route);
              return `  <url><loc>${server.canonicalUrl(route)}</loc>${updated ? `<lastmod>${updated}</lastmod>` : ''}</url>`;
            })
            .join('\n')}\n</urlset>\n`
        );

        // Old addresses become permanent redirects at the host, ahead of whatever
        // rules public/_redirects already holds.
        const redirectsFile = path.join(outDir, '_redirects');
        const existing = fs.existsSync(redirectsFile) ? fs.readFileSync(redirectsFile, 'utf8') : '';
        const width = Math.max(...server.redirects.map(([from]) => from.length)) + 2;
        fs.writeFileSync(
          redirectsFile,
          `# Old addresses (from src/config/redirects.ts)\n${server.redirects
            .map(([from, to]) => `${from.padEnd(width)}${to}  301`)
            .join('\n')}\n\n${existing}`
        );

        console.log(`\u2713 ${pages.length} pages pre-built as HTML`);
      } catch (error) {
        throw new Error(`Pages were not pre-built as HTML: ${error instanceof Error ? error.message : error}`);
      } finally {
        fs.rmSync(work, { recursive: true, force: true });
        fs.rmSync(path.join(outDir, '.vite'), { recursive: true, force: true });
      }
    },
  };
}
