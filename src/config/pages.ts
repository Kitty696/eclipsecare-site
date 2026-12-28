/**
 * The title and search description of every page, in one place.
 *
 * These are used three ways: the browser tab title, the text search engines
 * and link previews show, and the list of pages that are pre-built as HTML
 * when the site is published.
 */
import { services, servicePath } from '../data/services';
import { guides, guidePath } from '../data/guides';
import { site } from './site';
import { needTone, type Tone } from './tones';

export interface PageMeta {
  title: string;
  description: string;
  /** False asks search engines not to list the page. */
  index: boolean;
  /** Short name used in the breadcrumb trail given to search engines. */
  crumb?: string;
  /** The file in src/pages that draws the page, so it can be fetched early. */
  module?: string;
  /** The page's topic colour (see src/config/tones.ts). Slate if left out. */
  tone?: Tone;
  /** When the words were last checked, for pages that say so (YYYY-MM-DD). */
  updated?: string;
}

type PageEntry = Omit<PageMeta, 'index'>;

const publicPages: Record<string, PageEntry> = {
  '/': {
    title: 'NDIS provider Sydney, Melbourne and QLD | Eclipsecare',
    description:
      'Registered NDIS provider for Sydney, Melbourne and Queensland. Personal care, help at home, community access and support coordination. Free first chat.',
    module: 'HomePage',
  },
  '/services': {
    title: 'NDIS services and supports we provide | Eclipsecare',
    description:
      'NDIS supports in Sydney, Melbourne and Queensland: personal care, help at home, community access, transport, shared living, life skills and coordination.',
    crumb: 'Our services',
    module: 'Services',
  },
  '/getting-started': {
    title: 'Start or switch NDIS providers | Eclipsecare',
    description:
      'How to start with Eclipsecare or switch from another NDIS provider: what happens, what to have ready and what a service agreement covers.',
    crumb: 'How it works',
    module: 'GettingStarted',
    tone: 'blue',
  },
  '/guides': {
    title: 'NDIS guides in plain language | Eclipsecare',
    description:
      'Plain-language NDIS guides: changes in 2026 and 2027, price limits, choosing or changing a provider, service agreements and managing your funding.',
    crumb: 'NDIS guides',
    module: 'Guides',
    tone: 'blue',
  },
  '/referrals': {
    title: 'NDIS referrals, taking new participants | Eclipsecare',
    description:
      'Refer an NDIS participant in Sydney, Melbourne or Queensland. Taking new participants of all ages up to 65. For coordinators, families and carers.',
    crumb: 'Make a referral',
    module: 'Referrals',
    tone: 'blue',
  },
  '/about': {
    title: 'About Eclipsecare | Registered NDIS provider',
    description:
      'Eclipsecare is a registered NDIS provider based in Sydney, supporting people with disability in Sydney, Melbourne and Queensland.',
    crumb: 'About',
    module: 'About',
    tone: 'blue',
  },
  '/contact': {
    title: 'Contact Eclipsecare | NDIS provider, Pyrmont NSW',
    description: `Contact Eclipsecare on ${site.phone} or ${site.email}, send a message or book a free consultation. Office in Pyrmont, Sydney, by appointment.`,
    crumb: 'Contact',
    module: 'Contact',
    tone: 'blue',
  },
  '/your-rights': {
    title: 'Your rights as an NDIS participant | Eclipsecare',
    description:
      'Your rights as an NDIS participant: respect, choice, safety, privacy, clear information, advocacy and the right to complain.',
    crumb: 'Your rights',
    module: 'YourRights',
    tone: 'plum',
  },
  '/feedback-and-complaints': {
    title: 'Feedback and complaints | Eclipsecare',
    description:
      'How to give feedback or make a complaint about Eclipsecare, what happens next, and how to contact the NDIS Quality and Safeguards Commission.',
    crumb: 'Feedback and complaints',
    module: 'FeedbackAndComplaints',
    tone: 'plum',
  },
  '/quality-and-safeguards': {
    title: 'NDIS quality and safeguards | Eclipsecare',
    description:
      'How NDIS supports are kept safe: registration and audits, the NDIS Code of Conduct, worker screening, incident handling and privacy.',
    crumb: 'Quality and safeguards',
    module: 'QualityAndSafeguards',
    tone: 'plum',
  },
  '/emergency': {
    title: 'In an emergency | Eclipsecare',
    description: 'What to do in an emergency: call 000 first. Urgent contact details for Eclipsecare and other help lines.',
    crumb: 'In an emergency',
    module: 'Emergency',
    tone: 'red',
  },
  '/easy-read': {
    title: 'Easy Read guide to our NDIS supports | Eclipsecare',
    description: 'An Easy Read guide to Eclipsecare: who we are, how we can help, your rights and how to contact us.',
    crumb: 'Easy Read',
    module: 'EasyRead',
    tone: 'plum',
  },
  '/accessibility': {
    title: 'Accessibility | Eclipsecare',
    description:
      'How to make the Eclipsecare website easier to use, other ways to contact us, and how to tell us about a barrier.',
    crumb: 'Accessibility',
    module: 'Accessibility',
    tone: 'plum',
  },
  '/privacy-policy': {
    title: 'Privacy policy | Eclipsecare',
    description: 'How Eclipsecare collects, uses, stores and shares personal information, and how to see or correct yours.',
    crumb: 'Privacy policy',
    module: 'PrivacyPolicy',
  },
  '/terms-of-use': {
    title: 'Website terms | Eclipsecare',
    description: 'The terms that apply when you use the Eclipsecare website.',
    crumb: 'Website terms',
    module: 'TermsOfUse',
  },
};

/** Signed-in pages: they have a tab title but are kept out of search results. */
export const accountPages: Record<string, string> = {
  '/login': 'Sign in | Eclipsecare',
  '/signup': 'Create an account | Eclipsecare',
  '/forgot-password': 'Reset your password | Eclipsecare',
  '/reset-password': 'Choose a new password | Eclipsecare',
  '/portal': 'Participant portal | Eclipsecare',
  '/portal/documents': 'Documents | Eclipsecare portal',
  '/portal/requests': 'Requests | Eclipsecare portal',
  '/portal/agreements': 'Agreements and policies | Eclipsecare portal',
  '/portal/details': 'My details | Eclipsecare portal',
  '/admin': 'Admin | Eclipsecare',
  '/admin/enquiries': 'Website enquiries | Eclipsecare admin',
  '/admin/requests': 'Participant requests | Eclipsecare admin',
  '/admin/participants': 'Participants | Eclipsecare admin',
  '/admin/agreements': 'Agreements | Eclipsecare admin',
  '/admin/documents': 'Documents | Eclipsecare admin',
  '/admin/analytics': 'Website visits | Eclipsecare admin',
};

const notFound: PageMeta = {
  title: 'Page not found | Eclipsecare',
  description: 'This page could not be found on the Eclipsecare website.',
  index: false,
};

/** "/services/" and "/services" are the same page. */
export function normalisePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

export function getPageMeta(pathname: string): PageMeta {
  const path = normalisePath(pathname);

  const page = publicPages[path];
  if (page) return { ...page, index: true };

  const service = services.find((item) => servicePath(item.slug) === path);
  if (service) {
    return {
      title: service.seoTitle,
      description: service.seoDescription,
      crumb: service.title,
      module: 'ServicePage',
      tone: needTone[service.need],
      index: true,
    };
  }

  const guide = guides.find((item) => guidePath(item.slug) === path);
  if (guide) {
    return {
      title: guide.seoTitle,
      description: guide.description,
      crumb: guide.title,
      module: 'GuidePage',
      tone: 'blue',
      updated: guide.updated,
      index: true,
    };
  }

  const account = accountPages[path];
  if (account) return { title: account, description: notFound.description, index: false };

  return notFound;
}

/** The address search engines should treat as the page's one true address. */
export function canonicalUrl(pathname: string): string {
  const path = normalisePath(pathname);
  return `${site.url}${path === '/' ? '/' : path}`;
}

/** Every public page, in the order it appears in the sitemap. */
export const publicPaths: string[] = [
  '/',
  '/services',
  ...services.map((item) => servicePath(item.slug)),
  ...Object.keys(publicPages).filter((path) => path !== '/' && path !== '/services'),
  ...guides.map((item) => guidePath(item.slug)),
];

/** Breadcrumb trail for search engines, e.g. Home > Our services > Personal care. */
export function breadcrumbs(pathname: string): { name: string; url: string }[] {
  const path = normalisePath(pathname);
  if (path === '/') return [];
  const trail = [{ name: 'Home', url: canonicalUrl('/') }];
  if (path.startsWith('/services/')) trail.push({ name: 'Our services', url: canonicalUrl('/services') });
  if (path.startsWith('/guides/')) trail.push({ name: 'NDIS guides', url: canonicalUrl('/guides') });
  const meta = getPageMeta(path);
  if (meta.crumb) trail.push({ name: meta.crumb, url: canonicalUrl(path) });
  return trail;
}

/** The topic colour of a page, for the page frame to apply. */
export function pageTone(pathname: string): Tone {
  return getPageMeta(pathname).tone ?? 'slate';
}

/**
 * Facts about one page in the form search engines read (schema.org).
 * The business itself is described once, in index.html, and referred to by its "@id".
 */
export function structuredData(pathname: string): object[] {
  const path = normalisePath(pathname);
  const business = { '@id': `${site.url}/#business` };

  const service = services.find((item) => servicePath(item.slug) === path);
  if (service) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.title,
        serviceType: service.registrationGroups.join('; '),
        description: service.seoDescription,
        url: canonicalUrl(path),
        image: `${site.url}/images/service-${service.slug}.jpg`,
        provider: business,
      },
    ];
  }

  const guide = guides.find((item) => guidePath(item.slug) === path);
  if (guide) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        description: guide.description,
        url: canonicalUrl(path),
        image: `${site.url}/images/guides.jpg`,
        dateModified: guide.updated,
        inLanguage: 'en-AU',
        author: business,
        publisher: business,
      },
    ];
  }

  return [];
}
