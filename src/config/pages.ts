/**
 * The title and search description of every page, in one place.
 *
 * These are used three ways: the browser tab title, the text search engines
 * and link previews show, and the list of pages that are pre-built as HTML
 * when the site is published.
 */
import { services, servicePath } from '../data/services';
import { site } from './site';

export interface PageMeta {
  title: string;
  description: string;
  /** False asks search engines not to list the page. */
  index: boolean;
  /** Short name used in the breadcrumb trail given to search engines. */
  crumb?: string;
  /** The file in src/pages that draws the page, so it can be fetched early. */
  module?: string;
}

type PageEntry = Omit<PageMeta, 'index'>;

const publicPages: Record<string, PageEntry> = {
  '/': {
    title: 'Eclipsecare | Registered NDIS provider, Sydney',
    description:
      'Eclipsecare is a registered NDIS provider based in Pyrmont, Sydney. Personal care, help at home, community access, life skills, supported independent living and support coordination.',
    module: 'HomePage',
  },
  '/services': {
    title: 'Our services | Eclipsecare',
    description:
      'The NDIS supports Eclipsecare is registered to provide: personal care, help at home, community access, transport, supported independent living, life skills and support coordination.',
    crumb: 'Our services',
    module: 'Services',
  },
  '/getting-started': {
    title: 'How it works | Eclipsecare',
    description:
      'How to start with Eclipsecare or switch from another NDIS provider: what happens, what to have ready and what a service agreement covers.',
    crumb: 'How it works',
    module: 'GettingStarted',
  },
  '/referrals': {
    title: 'Make a referral | Eclipsecare',
    description:
      'Refer an NDIS participant to Eclipsecare. For support coordinators, local area coordinators, plan managers, families and carers.',
    crumb: 'Make a referral',
    module: 'Referrals',
  },
  '/about': {
    title: 'About Eclipsecare | Registered NDIS provider',
    description:
      'Eclipsecare is a registered NDIS provider based in Pyrmont, Sydney, supporting people with disability at home and in the community.',
    crumb: 'About',
    module: 'About',
  },
  '/contact': {
    title: 'Contact Eclipsecare | NDIS provider, Pyrmont NSW',
    description: `Contact Eclipsecare on ${site.phone} or ${site.email}, send a message or book a free consultation. Office in Pyrmont, Sydney, by appointment.`,
    crumb: 'Contact',
    module: 'Contact',
  },
  '/your-rights': {
    title: 'Your rights | Eclipsecare',
    description:
      'Your rights as an NDIS participant: respect, choice, safety, privacy, clear information, advocacy and the right to complain.',
    crumb: 'Your rights',
    module: 'YourRights',
  },
  '/feedback-and-complaints': {
    title: 'Feedback and complaints | Eclipsecare',
    description:
      'How to give feedback or make a complaint about Eclipsecare, what happens next, and how to contact the NDIS Quality and Safeguards Commission.',
    crumb: 'Feedback and complaints',
    module: 'FeedbackAndComplaints',
  },
  '/quality-and-safeguards': {
    title: 'Quality and safeguards | Eclipsecare',
    description:
      'How NDIS supports are kept safe: registration and audits, the NDIS Code of Conduct, worker screening, incident handling and privacy.',
    crumb: 'Quality and safeguards',
    module: 'QualityAndSafeguards',
  },
  '/emergency': {
    title: 'In an emergency | Eclipsecare',
    description: 'What to do in an emergency: call 000 first. Urgent contact details for Eclipsecare and other help lines.',
    crumb: 'In an emergency',
    module: 'Emergency',
  },
  '/easy-read': {
    title: 'Easy Read | Eclipsecare',
    description: 'An Easy Read guide to Eclipsecare: who we are, how we can help, your rights and how to contact us.',
    crumb: 'Easy Read',
    module: 'EasyRead',
  },
  '/accessibility': {
    title: 'Accessibility | Eclipsecare',
    description:
      'How to make the Eclipsecare website easier to use, other ways to contact us, and how to tell us about a barrier.',
    crumb: 'Accessibility',
    module: 'Accessibility',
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
const accountPages: Record<string, string> = {
  '/portal': 'Participant portal | Eclipsecare',
  '/admin': 'Admin | Eclipsecare',
  '/login': 'Sign in | Eclipsecare',
  '/signup': 'Create an account | Eclipsecare',
  '/analytics': 'Website analytics | Eclipsecare',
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
      title: `${service.title} | Eclipsecare`,
      description: `${service.intro} Eclipsecare, registered NDIS provider.`,
      crumb: service.title,
      module: 'ServicePage',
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
];

/** Breadcrumb trail for search engines, e.g. Home > Our services > Personal care. */
export function breadcrumbs(pathname: string): { name: string; url: string }[] {
  const path = normalisePath(pathname);
  if (path === '/') return [];
  const trail = [{ name: 'Home', url: canonicalUrl('/') }];
  if (path.startsWith('/services/')) trail.push({ name: 'Our services', url: canonicalUrl('/services') });
  const meta = getPageMeta(path);
  if (meta.crumb) trail.push({ name: meta.crumb, url: canonicalUrl(path) });
  return trail;
}
