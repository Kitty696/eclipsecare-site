import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { helplines, site } from '../config/site';
import { services, servicePath } from '../data/services';
import { commonQuestions } from './Faq';
import { hasActionBar } from './MobileActionBar';

/**
 * The chat in the corner of every public page. It gives set answers (the same ones as the
 * common questions on the site), asks a few questions, then sends an enquiry to the same
 * `enquiries` table as the message form. There is no AI. How it works is in public/chat/lead-chat.js.
 */

interface ChatEnquiry {
  name: string;
  phone: string;
  email: string;
  note: string;
  picks: Record<string, string>;
}
type ChatWindow = Window & { LeadChat?: (setup: unknown) => { remove: () => void; box: HTMLElement } | null };

const colours = { ink: '#1c2a40', paper: '#ffffff', tint: '#e6eef8', main: '#394f6f', on: '#ffffff', focus: '#a66c08', edge: 'transparent', r: '12px', font: "'Lexend Variable',Lexend,system-ui,sans-serif" };
const highContrast = { ...colours, ink: '#000000', tint: '#ffffff', main: '#000000', edge: '#000000', focus: '#000000' };

/** The words that lead to each common question when someone types instead of tapping. */
const keywords: Record<string, string> = {
  'Do I need an NDIS plan before I contact you?': 'plan|eligib|apply|ndia',
  'Is the first consultation really free?': 'free|consult|first (meeting|visit|call)|obligation',
  'Can I use Eclipsecare if my plan is self-managed or plan-managed?': 'self.?managed|plan.?manage|agency.?managed|managed',
  'Can I change providers?': 'change|switch|leave|another provider|current provider',
  'What does it cost?': 'cost|price|pay|fees?|rates?|charge|money',
  'What should I have ready?': 'ready|bring|prepare|need to have|documents?',
  'Can someone contact you for me?': 'for me|my (son|daughter|mum|mother|dad|father|brother|sister|husband|wife)|family|guardian|nominee|behalf|coordinator',
  'What if I am not happy with my support?': 'complain|unhappy|not happy|feedback|problem',
};

const roles = ['I am an NDIS participant', 'I am a family member or carer', { t: 'I am a support coordinator', tip: 'Thank you. If you are ready to refer someone, the referral form also records that they have agreed to it. You can keep going here for a general question.', links: [{ t: 'Referral form', href: '/referrals' }] }, 'Someone else'];
const NOT_SURE = 'Not sure yet';

async function deliver(e: ChatEnquiry) {
  // The database code is only fetched when an enquiry is actually sent.
  const { supabase } = await import('../lib/supabase');
  const { error } = await supabase.from('enquiries').insert({
    kind: 'enquiry',
    role: e.picks.role,
    name: e.name,
    phone: e.phone || null,
    email: e.email || null,
    preferred_contact: e.picks.reply,
    services: services.some((s) => s.title === e.picks.service) ? [e.picks.service] : [],
    message: ['From the website chat.', `NDIS plan: ${e.picks.plan}`, `Looking for: ${e.picks.service}`, e.note].filter(Boolean).join('\n'),
    page: window.location.pathname,
  });
  if (error) throw error;
}

const setup = () => ({
  name: site.name,
  phone: site.phone,
  email: site.email,
  privacy: '/privacy-policy',
  button: 'Chat with us',
  colours: document.documentElement.classList.contains('hc') ? highContrast : colours,
  avoid: ['.mobile-action-bar', '.cookie-notice'],
  hello: `Hello. I can answer common questions, or ask you a few short ones so our team can call you.\nIn an emergency, call ${helplines.emergency.phone}.`,
  start: 'Ask about support',
  topics: [
    ...commonQuestions.map((x) => ({ q: x.question, a: x.answer, k: keywords[x.question] ?? '$^' })),
    {
      q: 'What supports do you offer?',
      a: `${services.map((s) => s.title).join('\n')}\nChoose one to read more.`,
      k: 'supports?|services?|offer|help with|personal care|clean|transport|community',
      links: services.map((s) => ({ t: s.title, href: servicePath(s.slug) })),
    },
  ],
  hidden: [
    {
      q: 'I need urgent help',
      first: true,
      k: 'emergenc|suicid|kill|die|hurt|harm|abus|unsafe|danger|neglect|assault|hit me|scared',
      a: `If you or someone else is in danger, call ${helplines.emergency.phone} now.\nThis chat is not watched by a person, so please call. These services can also help.`,
      links: [helplines.emergency, helplines.lifeline, helplines.abuseHotline, helplines.ndisCommission].map((h) => ({ t: `${h.name}: ${h.phone}`, href: h.href })),
    },
    {
      q: 'Supported independent living',
      k: '\\bsil\\b|independent living|group home|accommodation|housing',
      a: 'Supported independent living is not one of the services we list. Call us if you would like to talk about the supports we do offer.',
    },
  ],
  steps: [
    { key: 'role', label: 'About you', ask: 'Who are you?', options: roles },
    { key: 'service', label: 'Support', ask: 'What kind of support are you looking for?', options: [...services.map((s) => s.title), NOT_SURE] },
    { key: 'plan', label: 'NDIS plan', ask: 'Is there an NDIS plan in place?', options: ['Yes', 'Not yet', 'Not sure'] },
    { key: 'reply', label: 'Best way to reply', ask: 'How would you like us to reply?', options: ['Phone', 'Email', 'Text message'] },
  ],
  detailsAsk: 'Thank you. What is your name, and how can we reach you?',
  noteLabel: 'Anything you would like us to know? (optional)',
  sendLabel: 'Send my message',
  notice: 'We use these details to reply to you. Please leave out detailed health information. We can talk about that in person.',
  thanks: 'Thank you. We have your message, and we aim to reply within one business day.\nYou can also book a free first consultation.',
  thanksLinks: [{ t: 'Book a time', href: site.bookingUrl }],
  unsure: 'I only have set answers, and none of them covers that. Choose "Ask about support" and I will add your question to your message so a person can answer, or call us.',
  foot: [{ t: `Call ${site.phone}`, href: site.phoneHref }, { t: 'Book', href: site.bookingUrl }],
  deliver,
});

export default function GuidedChat() {
  const { pathname } = useLocation();
  const on = hasActionBar(pathname);

  useEffect(() => {
    if (!on) return;
    let gone = false;
    let chat: ReturnType<NonNullable<ChatWindow['LeadChat']>> = null;
    const w = window as ChatWindow;
    const begin = () => {
      if (!gone && w.LeadChat) chat = w.LeadChat(setup());
    };
    let script: HTMLScriptElement | undefined;
    if (w.LeadChat) begin();
    else {
      script = document.createElement('script');
      script.src = '/chat/lead-chat.js';
      script.addEventListener('load', begin);
      document.head.appendChild(script);
    }
    // Follow the "Higher contrast" choice in the Accessibility menu.
    const watch = new MutationObserver(() => {
      const c = document.documentElement.classList.contains('hc') ? highContrast : colours;
      Object.entries(c).forEach(([k, v]) => chat?.box.style.setProperty(`--${k}`, v));
    });
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      gone = true;
      script?.removeEventListener('load', begin);
      watch.disconnect();
      chat?.remove();
    };
  }, [on]);

  return null;
}
