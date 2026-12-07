/**
 * Eclipsecare site facts.
 *
 * Every business detail shown on the site is read from this file, so a
 * change here updates the whole site. Only put things here that are true
 * today and that you could show evidence for if asked.
 */

export const site = {
  name: 'Eclipsecare',
  legalName: 'Eclipsecare Pty Ltd',
  url: 'https://eclipsecare.com.au',

  abn: '45 655 315 030',
  ndisRegistrationNumber: '4050163667',
  /** This provider's entry on the NDIS Commission's public register. */
  ndisRegisterUrl: 'https://www.ndiscommission.gov.au/provider-registration/eclipsecare-pty-ltd',

  phone: '0419 719 084',
  phoneHref: 'tel:+61419719084',
  email: 'support@eclipsecare.com.au',
  emailHref: 'mailto:support@eclipsecare.com.au',

  address: {
    street: '100 Harris Street',
    suburb: 'Pyrmont',
    state: 'NSW',
    postcode: '2009',
    note: 'Visits by appointment',
  },

  hours: [
    { days: 'Monday to Friday', time: '8:30 am to 5:00 pm' },
    { days: 'Saturday', time: 'By appointment' },
    { days: 'Sunday', time: 'Closed' },
  ],

  bookingUrl: 'https://calendly.com/eclipsecare-support/30min',
} as const;

/** Independent bodies people can go to. Checked against each body's website, December 2026. */
export const helplines = {
  emergency: { name: 'Police, fire or ambulance', phone: '000', href: 'tel:000' },
  ndisCommission: {
    name: 'NDIS Quality and Safeguards Commission',
    phone: '1800 035 544',
    href: 'tel:1800035544',
    tty: '133 677',
    hours: 'Monday to Friday, 9 am to 5 pm',
    url: 'https://www.ndiscommission.gov.au',
    complaintsUrl: 'https://www.ndiscommission.gov.au/contact-us/makeacomplaint',
  },
  abuseHotline: {
    name: 'National Disability Abuse and Neglect Hotline',
    phone: '1800 880 052',
    href: 'tel:1800880052',
    hours: 'Monday to Friday, 9 am to 7 pm',
  },
  advocacy: {
    name: 'Disability Advocacy Support Helpline',
    phone: '1800 643 787',
    href: 'tel:1800643787',
  },
  ndia: {
    name: 'National Disability Insurance Agency (NDIA)',
    phone: '1800 800 110',
    href: 'tel:1800800110',
    url: 'https://www.ndis.gov.au',
  },
  lifeline: { name: 'Lifeline', phone: '13 11 14', href: 'tel:131114' },
  oaic: {
    name: 'Office of the Australian Information Commissioner',
    phone: '1300 363 992',
    href: 'tel:1300363992',
    url: 'https://www.oaic.gov.au',
  },
} as const;

/**
 * Optional content. Each block stays off the site until it is filled in,
 * so nothing appears here that has not been supplied by Eclipsecare.
 */
export const optional: {
  testimonials: { quote: string; name: string; role: string }[];
  vacancies: { suburb: string; description: string; available: string }[];
  googleReviewsUrl: string;
  referrerInfo: { serviceArea: string; ageGroups: string; availability: string; contactName: string };
} = {
  /**
   * Real quotes only, with the person's written consent on file.
   * Example: { quote: 'They listen.', name: 'Sam', role: 'Participant' }
   */
  testimonials: [],

  /**
   * Homes with a supported independent living vacancy right now.
   * Example: { suburb: 'Ryde', description: 'Single-storey home, 4 bedrooms', available: '1 room' }
   * Never include anything that could identify the people who live there.
   */
  vacancies: [],

  /** Link to the Google Business reviews page, if there is one. */
  googleReviewsUrl: '',

  /**
   * The first things a support coordinator asks. Shown on the referral page.
   * Leave a line empty to hide it.
   */
  referrerInfo: {
    serviceArea: '', // e.g. 'Inner Sydney, the Inner West and the Eastern Suburbs'
    ageGroups: '', // e.g. 'Adults aged 18 to 64'
    availability: '', // e.g. 'Taking new referrals for weekday support'
    contactName: '', // e.g. 'Ask for Evan'
  },
};
