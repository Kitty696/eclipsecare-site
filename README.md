# Eclipsecare website

The public website for Eclipsecare Pty Ltd (eclipsecare.com.au). Built with Vite, React, TypeScript and Tailwind CSS.

## Working on the site

```
npm install
npm run dev      # local preview
npm run build    # production build in dist/
```

## Publishing (Cloudflare)

The site is built and published by Cloudflare from this repository. Every change to `main` is
live about a minute later.

It can be set up in Cloudflare either way, and `wrangler.jsonc` and the settings below cover both:

| | As a Worker ("Import a repository") | As a Pages project |
| --- | --- | --- |
| Project name | must stay `eclipsecare-site` | any |
| Build command | `npm run build` | `npm run build` |
| Deploy command | `npx wrangler deploy` | (none) |
| Build output directory | (read from `wrangler.jsonc`) | `dist` |
| Build variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | the same |

The two variables are read when the site is built, so after changing them, run the build again.
Without them the public pages still work and forms offer email instead, but the portal shows a
"did not load" message.

Cloudflare reads `public/_headers` (caching) and the redirects file that is written at build time
from `src/config/redirects.ts` (old addresses).

## Supabase

The participant portal, the message forms and the cookie-consent log use Supabase. They need
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to be set. The public pages do not depend on
Supabase: they still load if it is unavailable, and a form that cannot save offers email instead.

## The rule for content

Only publish what is true today and could be shown to an auditor. In particular:

- **Services** must match the registration groups on Eclipsecare's entry in the NDIS provider
  register. They live in `src/data/services.ts`. Do not add a service the registration does not cover.
- **No statistics, certifications, awards or named staff** unless there is evidence on file.
- **Help-line numbers** live in `src/config/site.ts` and were checked against each body's own
  website. Re-check them when editing.

## Where things live

| What | Where |
| --- | --- |
| Phone, email, address, ABN, registration number, booking link | `src/config/site.ts` |
| Help lines (NDIS Commission, advocacy, emergency) | `helplines` in `src/config/site.ts` |
| Services: names, descriptions, what is included, funding notes | `src/data/services.ts` |
| Getting-started steps and common questions | `src/components/Steps.tsx`, `src/components/Faq.tsx` |
| Testimonials, SIL vacancies, referrer facts, Google reviews link | `optional` in `src/config/site.ts` (hidden until filled in) |
| Accessibility menu (text size, contrast, listen, print) | `src/components/AccessibilityMenu.tsx` |
| Easy Read page | `src/pages/EasyRead.tsx` |
| Message and referral form, feedback form | `src/components/EnquiryForm.tsx`, `src/components/FeedbackForm.tsx` |
| Header and menus, footer | `src/components/MainNav.tsx`, `src/components/Footer.tsx` |
| Page addresses | `src/App.tsx` |
| Redirects from old addresses | `src/config/redirects.ts` |
| Each page's tab title and search description | `src/config/pages.ts` |
| Photos (each saved as .avif, .webp and .jpg) | `public/images/` |
| Caching and safety rules for the web host | `public/_headers` |
| Colours, typeface, corner radius, shadows | `tailwind.config.js` |
| Buttons, links, form fields and other shared styles | `src/index.css` |

If the address, phone number or registration details change, also update the structured data
block in `index.html`.

**Adding a page:** add its address in `src/App.tsx` and its title and description in
`src/config/pages.ts`. The sitemap is rebuilt from that list every time the site is built.

## How the site is kept fast

- **Pages are pre-built.** At the end of every build, `prerender.plugin.ts` writes each public
  page out as ready-made HTML (`dist/services.html` and so on), with its own title, description
  and breadcrumb data. Visitors see the page as soon as it downloads, and search engines read it
  without running scripts. If that step ever fails the build still succeeds and the site works
  the earlier way, drawing pages in the browser.
- **Sign-in and database code stays out of the public pages.** It is only downloaded on the
  portal, admin and sign-in pages, or at the moment a form is sent. Visit counting is only
  downloaded for visitors who allowed it in the cookie notice.
- **Each page loads only its own script**, and the rest are fetched quietly afterwards so moving
  between pages is instant (skipped for visitors with "data saver" turned on).
- **Photos** are served in modern formats with a JPEG fallback. To replace one, save the new
  photo under the same three file names.

`dist/` is roughly 1.8 MB. Anything dropped into `public/` is uploaded with the site, so keep
unused files out of it.

## Messages from the website

The message, referral and feedback forms save to the `enquiries` table in Supabase
(`supabase/migrations/20261206120000_create_enquiries.sql`). Messages show up in the admin portal
under "Website enquiries". Anyone can send a message; only admins can read them.

If saving fails, the visitor is shown their message ready to send by email instead, so an
enquiry is never silently lost.

## Design rules

- Colours come from five scales only: `primary` (brand navy, from the logo), `accent` (amber),
  `success` (green), `error` (red) and `gray`. Do not add other Tailwind colour families.
- Red is reserved for emergencies and errors. Amber is for the main call to action on dark
  backgrounds and for keyboard focus.
- Every inner page starts with `<PageHeader title="…" intro="…" />`.
- Motion is limited to a short fade when a page or panel changes. No looping animations.
- Copy uses Australian spelling and plain language. Buttons and form fields are at least 48px tall.
- The typeface is Lexend, which was designed to make reading easier. It is self-hosted.

## What is not in this repository

The articles, the old home-page video and the stock photos that were taken off the website are
not kept here. They are in the earlier private repository (`New_Website`), under `archive/`,
together with the full history of the previous site.
