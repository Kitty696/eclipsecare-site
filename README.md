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

## Visit counting

`src/lib/visits.ts` counts visits with PostHog. It runs only for visitors who chose "Allow counting",
and only on the public pages. It sends page views and nothing else: no clicks, no form answers, no
recordings, no cookies. Never use it in the portal or the admin area.

## Supabase

The participant portal, the message forms and the cookie-consent log use Supabase. They need
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to be set. The public pages do not depend on
Supabase: they still load if it is unavailable, and a form that cannot save offers email instead.

The database is one Supabase project of its own (`eclipsecare`, Sydney region). Everything in it
is created by a single script, `supabase/migrations/20261207120000_eclipsecare_database.sql`,
pasted into the Supabase SQL Editor. The email alerts are a second, separate script (see
"Messages from the website"). `ADMIN_SETUP.md` has the steps, how to make an account an
admin, and the sign-in and email settings the portal relies on.

The script gives the website the least access that still works: a visitor who is not signed in
can only add rows (a message, a cookie choice, a page view), a participant can reach only their
own rows, and nothing can be read without signing in. If the site needs a new table or column,
add it to that script together with its rule and its permission, then run the script again.

## The portal and admin area

Sign-in pages, the participant portal (`/portal`) and the admin area (`/admin`) share one frame,
`src/components/AccountArea.tsx`, which is separate from the public site so that none of their
code is downloaded by ordinary visitors.

- A participant sees only their own documents, requests, confirmations and details. That is
  enforced by the database's access rules, not by the pages.
- Admin rights are given in the Supabase dashboard only. The website cannot grant them.
- Uploaded files live in a private storage bucket, in a folder per person, and are opened through
  links that last one minute.
- `CUSTOMER_PORTAL_GUIDE.md` describes the portal for participants.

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
| Sign-in pages | `src/pages/Login.tsx`, `Signup.tsx`, `ForgotPassword.tsx`, `ResetPassword.tsx` |
| Participant portal pages | `src/pages/Portal.tsx` and `src/pages/portal/` |
| Admin pages | `src/pages/Admin.tsx` and `src/pages/admin/` |
| Portal wording: document types, urgency, request status, the four agreements | `src/lib/portal.ts` |
| Which colour each page and service uses | `tone` in `src/config/pages.ts`, `src/config/tones.ts` |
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

The message, referral and feedback forms save to the `enquiries` table in Supabase. Messages show up in the admin area
under "Website enquiries". Anyone can send a message; only admins can read them.

Each new message, and each request sent from the portal, also emails support@eclipsecare.com.au. The
email gives the type and the supports picked, with a link to the admin area. It leaves out names, contact
details and the message itself, because those can include health information. The database asks an
n8n workflow, "Eclipsecare - Website enquiry alerts", to send it. The setup is in
`supabase/migrations/20270101090000_enquiry_email_alerts.sql`. If an alert fails, the message is still saved.

If saving fails, the visitor is shown their message ready to send by email instead, so an
enquiry is never silently lost.

## Design rules

- Colours come from five fixed scales: `primary` (brand navy, from the logo), `accent` (amber),
  `success` (green), `error` (red) and `gray`. Do not add other Tailwind colour families.
- On top of those, each page has one **topic colour**, used through the `tone` scale
  (`bg-tone-50`, `text-tone-700`, `border-tone-500` and so on). A section picks its colour with
  `data-tone="…"`, and everything inside follows. The colours are defined once at the top of
  `src/index.css`:

  | Tone | Used for |
  | --- | --- |
  | teal | Support at home: personal care, household tasks. Documents in the portal |
  | coral | Getting out: community participation, transport. Requests in the portal |
  | amber | Supported independent living |
  | green | Life skills |
  | blue | Support coordination, and the "working with us" pages. My details in the portal |
  | plum | Your rights and safety pages. Agreements in the portal |
  | red | The emergency page only |
  | slate | Everything else |

  Within a tone, text uses 700 or 900, icons 600, backgrounds 50 or 100, and borders and shapes
  200 or 500. Those pairings were checked for contrast; other pairings were not. Buttons and
  links stay navy and amber on every page. High-contrast mode turns every tone black and white.
- Red is reserved for emergencies and errors. Amber is for the main call to action on dark
  backgrounds and for keyboard focus.
- Every inner page starts with `<PageHeader title="…" intro="…" />`.
- Motion is limited to a short fade when a page or panel changes. No looping animations.
- Copy uses Australian spelling and plain language. Buttons and form fields are at least 48px tall.
- The typeface is Lexend, which was designed to make reading easier. It is self-hosted.

## What is not in this repository

The articles, the old home-page video and the stock photos that were taken off the website are
not kept here. They are in the earlier private repository (`New_Website`), under `archive/`,
together with the full history of the previous site. The database scripts written for the
earlier, Bolt-made database are there too; that database is no longer used.
