import { site } from '../config/site';

export interface FaqItem {
  question: string;
  answer: string;
}

/** Questions that open and close. Built on <details>, so it works with a keyboard and without scripts. */
export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {items.map((item) => (
        <details key={item.question} className="accordion">
          <summary>{item.question}</summary>
          <div>
            <p className="max-w-measure pb-5 text-gray-700">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}

export const commonQuestions: FaqItem[] = [
  {
    question: 'Where do you work, and who can you support?',
    answer: `We support people in ${site.serviceArea}, of all ages up to 65. We are taking new participants. Tell us your suburb and what you need, and we will tell you plainly whether we have the right support worker for you.`,
  },
  {
    question: 'Do I need an NDIS plan before I contact you?',
    answer:
      'No. Most people we support have an NDIS plan, but you are welcome to talk to us while you are still working things out. To apply for the NDIS, contact the NDIA on 1800 800 110 or visit ndis.gov.au.',
  },
  {
    question: 'Is the first consultation really free?',
    answer: 'Yes. The first consultation costs nothing and you are under no obligation to go ahead.',
  },
  {
    question: 'Can I use Eclipsecare if my plan is self-managed or plan-managed?',
    answer:
      'Yes. Eclipsecare is a registered provider, so we can work with you whether your funding is managed by the NDIA, by a plan manager or by you.',
  },
  {
    question: 'Can I change providers?',
    answer:
      'Yes. It is your plan and your choice. Check your current service agreement for any notice period, then tell us when you would like to start and we will plan the changeover with you.',
  },
  {
    question: 'What does it cost?',
    answer:
      'NDIS supports are priced under the NDIS Pricing Arrangements and Price Limits, which the NDIA publishes. The price of each of your supports is written in your service agreement, so you see it before you agree to anything.',
  },
  {
    question: 'What should I have ready?',
    answer:
      'If you have them, your NDIS plan, your NDIS number and a few notes on what you want support with. If you do not have everything, that is fine. We can work it out together.',
  },
  {
    question: 'Can someone contact you for me?',
    answer:
      'Yes. Family members, guardians, nominees and support coordinators are welcome to contact us. We make sure the participant is part of decisions about their own support.',
  },
  {
    question: 'What if I am not happy with my support?',
    answer:
      'Tell us. You can also complain to the NDIS Quality and Safeguards Commission on 1800 035 544 at any time. Making a complaint does not affect your supports.',
  },
];
