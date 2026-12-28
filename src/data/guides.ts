/**
 * The guides: plain-language information about the NDIS.
 *
 * This file holds only what lists and search engines need. The text of each
 * guide is in guideContent.tsx, so it is downloaded only when a guide is opened.
 */
export interface Guide {
  slug: string;
  title: string;
  /** Browser tab and search result title. */
  seoTitle: string;
  /** Search description, about 120 to 160 characters. */
  description: string;
  /** One or two sentences under the page title and on cards. */
  intro: string;
  /** When the text was last checked against its sources (YYYY-MM-DD). */
  updated: string;
}

export const guides: Guide[] = [
  {
    slug: 'ndis-changes-2026-2027',
    title: 'NDIS changes in 2026 and 2027',
    seoTitle: 'NDIS changes 2026 and 2027: dates to know | Eclipsecare',
    description:
      'What is changing in the NDIS and when: the October 2026 budget changes, 2027 plan renewals, the price pause, new planning and support coordination.',
    intro: 'The main dates, what each change means for you, and what stays the same.',
    updated: '2026-12-24',
  },
  {
    slug: 'choosing-an-ndis-provider',
    title: 'How to choose an NDIS provider',
    seoTitle: 'How to choose an NDIS provider: what to ask | Eclipsecare',
    description:
      'Questions to ask an NDIS provider before you sign, how to check the provider register, and the warning signs that mean you should slow down.',
    intro: 'Questions to ask before you sign anything, and how to check the answers for yourself.',
    updated: '2026-12-24',
  },
  {
    slug: 'how-to-change-ndis-providers',
    title: 'How to change NDIS providers',
    seoTitle: 'How to change NDIS providers, step by step | Eclipsecare',
    description:
      'You can change NDIS providers. How to check your notice period, avoid a gap in support, tell the right people and move your service agreement.',
    intro: 'You can change providers. These steps help you do it without a gap in your support.',
    updated: '2026-12-24',
  },
  {
    slug: 'ndis-prices-2026-27',
    title: 'NDIS price limits for 2026-27',
    seoTitle: 'NDIS price limits 2026-27: hourly rates | Eclipsecare',
    description:
      'NDIS hourly price limits for 2026-27: personal care, community access, cleaning and support coordination on weekdays, weekends and public holidays.',
    intro: 'The most a provider can charge for common supports where a limit applies, in one table.',
    updated: '2026-12-24',
  },
  {
    slug: 'ndis-plan-management-options',
    title: 'Self-managed, plan-managed or NDIA-managed?',
    seoTitle: 'Self, plan or NDIA-managed NDIS funding | Eclipsecare',
    description:
      'Three ways to manage NDIS funding compared: who pays the bills, which providers you can use, whether price limits apply and what changes in 2027.',
    intro: 'Three ways to manage your NDIS funding, and what each one means for choosing a provider.',
    updated: '2026-12-24',
  },
  {
    slug: 'ndis-service-agreements',
    title: 'NDIS service agreements explained',
    seoTitle: 'NDIS service agreements: what to check | Eclipsecare',
    description:
      'What an NDIS service agreement should cover, the parts to read twice, and questions to ask about prices, cancellations and notice before you sign.',
    intro: 'What should be in the agreement, and the parts worth reading twice before you sign.',
    updated: '2026-12-24',
  },
  {
    slug: 'support-coordinator-lac-plan-manager',
    title: 'Support coordinator, LAC or plan manager?',
    seoTitle: 'Support coordinator, LAC or plan manager? | Eclipsecare',
    description:
      'Who does what in the NDIS: how support coordinators, local area coordinators and plan managers differ, and which one to call for a problem.',
    intro: 'Three roles that are easy to mix up, and who to call for what.',
    updated: '2026-12-24',
  },
];

export const guidePath = (slug: string) => `/guides/${slug}`;
