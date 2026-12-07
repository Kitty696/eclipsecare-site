/**
 * Topic colours.
 *
 * Colour on this site says what a page is about. Each kind of support has its
 * own colour, and the other pages follow the three groups in the footer:
 *
 *   teal   – help at home (personal care, household tasks)
 *   coral  – getting out and about (community, transport)
 *   amber  – a home with support (supported independent living)
 *   green  – building skills
 *   blue   – making a plan work (support coordination), and "Working with us" pages
 *   plum   – "Your rights and safety" pages
 *   red    – the emergency page
 *   slate  – everything else (the brand navy)
 *
 * A page or card takes a colour with `data-tone="teal"`, and the `tone-…`
 * colour classes inside it follow. The colours themselves are in src/index.css.
 * Buttons and links stay navy and amber everywhere, so the site still reads as one.
 */
import type { NeedKey } from '../data/services';

export type Tone = 'slate' | 'blue' | 'teal' | 'coral' | 'amber' | 'green' | 'plum' | 'red';

export const needTone: Record<NeedKey, Tone> = {
  home: 'teal',
  out: 'coral',
  living: 'amber',
  skills: 'green',
  plan: 'blue',
};
