/**
 * Old addresses and where they now lead, so existing links and search
 * results still land somewhere useful.
 *
 * This one list is used twice: the web host sends a permanent redirect for
 * each (written into `_redirects` when the site is built), and the app itself
 * also redirects, as a fallback for hosts that do not read that file.
 */
export const redirects: [from: string, to: string][] = [
  ['/core-supports', '/services'],
  ['/capacity-building', '/services/life-skills'],
  ['/capital-supports', '/services'],
  ['/support-coordination', '/services/support-coordination'],
  ['/participant-transition', '/getting-started'],
  ['/service-agreements', '/guides/ndis-service-agreements'],
  ['/participant-rights', '/your-rights'],
  ['/complaints-process', '/feedback-and-complaints'],
  ['/reporting-providers', '/feedback-and-complaints'],
  ['/emergency-procedures', '/emergency'],
  ['/quality-standards', '/quality-and-safeguards'],
  ['/code-of-conduct', '/quality-and-safeguards'],
  ['/compliance/*', '/quality-and-safeguards'],
  ['/terms-of-service', '/terms-of-use'],
  ['/participant-portal', '/portal'],
  ['/analytics', '/admin/analytics'],
  ['/articles/*', '/guides'],
  ['/articles', '/guides'],
  ['/services/supported-independent-living', '/services/shared-living-and-short-stays'],
];
