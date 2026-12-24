/**
 * The text of each guide, with the sources it relies on.
 *
 * Keep to what the sources say. Rules and prices change: when you re-check a
 * guide, update its date in guides.ts.
 */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { helplines } from '../config/site';

export interface GuideSection {
  id: string;
  heading: string;
  body: ReactNode;
}

export interface GuideContent {
  sections: GuideSection[];
  /** The answer in two or three plain sentences, shown first. Must match the sections below. */
  short: string[];
  sources: { label: string; url: string }[];
}

const changesPage = {
  label: 'About the changes to the NDIS, Department of Health, Disability and Ageing',
  url: 'https://www.health.gov.au/our-work/ndis-legislation-changes/amendments/ndis-amendment-securing-the-ndis-for-future-generations-bill-2026/about-the-changes-to-the-ndis',
};
const register = {
  label: 'NDIS provider register, NDIS Quality and Safeguards Commission',
  url: 'https://www.ndiscommission.gov.au/provider-registration/find-registered-provider',
};
const pricing = {
  label: 'Pricing arrangements, National Disability Insurance Agency',
  url: 'https://www.ndis.gov.au/providers/pricing-and-payments/pricing/pricing-arrangements',
};

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className={`w-full border-collapse text-left ${head.length > 3 ? 'min-w-[40rem]' : ''}`}>
        <caption className="pb-3 text-left text-gray-700">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-tone-500">
            {head.map((cell) => (
              <th key={cell} scope="col" className="py-3 pr-4 align-bottom font-bold text-gray-900">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first} className="border-b border-gray-200">
              <th scope="row" className="py-3 pr-4 align-top font-semibold text-gray-900">
                {first}
              </th>
              {rest.map((cell, index) => (
                <td key={head[index + 1]} className="py-3 pr-4 align-top text-gray-800">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const guideContent: Record<string, GuideContent> = {
  'ndis-changes-2026-2027': {
    short: [
      'Budgets for community participation and daily living skills are being reduced, as plans are reassessed or renewed.',
      'Help at home, such as personal care and cleaning, is not part of that change.',
      'You can keep using your current plan until it is replaced.',
    ],
    sections: [
      {
        id: 'dates',
        heading: 'The dates in one place',
        body: (
          <>
            <p>
              The law behind these changes passed Parliament on 19 August 2026. The changes arrive in stages, so most people will
              not notice them all at once.
            </p>
            <Table
              caption="Main NDIS changes for participants, by date"
              head={['When', 'What changes']}
              rows={[
                ['1 October 2026', 'Budgets for some community participation and daily living skills supports start being reduced in new and reassessed plans.'],
                ['1 December 2026', 'Claims for a support must be made within 90 days of the support being delivered.'],
                ['1 January 2027', 'Lower price limits apply to some supports from unregistered providers, for people with plan-managed funding.'],
                ['1 February 2027', 'The budget changes start to reach everyone else, as each plan is renewed.'],
                ['1 April 2027', 'People start moving to a new way of planning, called new framework planning.'],
                ['1 July 2027', 'Plan budgets and most price limits pause for a year. Registration of providers of higher-risk supports starts to roll out.'],
                ['1 October 2027', 'Plan managers must come from a list approved by the Government. There is time to switch.'],
                ['1 January 2028', 'New rules for getting into the NDIS begin.'],
                ['1 July 2028', 'Support coordination is no longer paid for from individual plans.'],
              ]}
            />
          </>
        ),
      },
      {
        id: 'budgets',
        heading: 'The October 2026 budget changes',
        body: (
          <>
            <p>Two kinds of budget are being reduced:</p>
            <ul>
              <li>social, economic and community participation supports, by 50 per cent</li>
              <li>improved daily living skills supports, by 10 per cent.</li>
            </ul>
            <p>
              This happens when your plan is approved, reassessed or, from 1 February 2027, renewed. You can keep using your current
              plan until then. If you were not using the whole budget, your spending may not drop by the same amount.
            </p>
            <p>
              Support at home is not part of this change. That includes help with eating, drinking, dressing, toileting, laundry and
              cleaning. Home modifications, mobility equipment and transport are also not affected.
            </p>
          </>
        ),
      },
      {
        id: 'pause',
        heading: 'The 2027 pause on budgets and prices',
        body: (
          <p>
            Plan budgets usually rise each year with prices. From 1 July 2027 to 30 June 2028 they will not. Most NDIS price limits
            will stay at their 2026-27 level for the same year. The pause does not, on its own, reduce your budget, and you can still
            ask for a plan change if your needs change.
          </p>
        ),
      },
      {
        id: 'access',
        heading: 'Who can use the NDIS from 2028',
        body: (
          <p>
            Nothing changes about how people get into the NDIS before 1 January 2028. After that, access will depend on an assessment
            of how your disability affects your day-to-day life. People already in the NDIS will be reassessed gradually over three
            years, and can ask for a review if they disagree with a decision.
          </p>
        ),
      },
      {
        id: 'now',
        heading: 'What you can do now',
        body: (
          <>
            <ul>
              <li>Find your plan's reassessment or end date and write it down.</li>
              <li>List the activities and skills supports you use now, and which matter most to you.</li>
              <li>Check that your providers send invoices promptly, because of the 90-day limit on claims.</li>
              <li>If your needs have changed, talk to the NDIA about a plan change. Do not wait for the renewal.</li>
            </ul>
            <p>
              The NDIA is on <a href={helplines.ndia.href}>{helplines.ndia.phone}</a>. For free, independent help to speak up about a
              decision, call the {helplines.advocacy.name} on <a href={helplines.advocacy.href}>{helplines.advocacy.phone}</a>.
            </p>
          </>
        ),
      },
    ],
    sources: [
      changesPage,
      {
        label: 'New 90-day claiming timeframe starts 1 December 2026, National Disability Insurance Agency',
        url: 'https://www.ndis.gov.au/news/11764-new-90-day-claiming-timeframe-starts-1-december-2026',
      },
    ],
  },

  'choosing-an-ndis-provider': {
    short: [
      "Check the provider register for the support you want, not only the provider's name.",
      'Ask who will support you, what it costs and how to cancel, and get the prices in writing.',
      'Do not sign on the spot. A good provider will give you time.',
    ],
    sections: [
      {
        id: 'register',
        heading: 'Start with the provider register',
        body: (
          <>
            <p>
              Registered providers are listed on a public register kept by the NDIS Commission. Search for the provider's name and
              check three things:
            </p>
            <ul>
              <li>the registration status says it is approved, and the end date has not passed</li>
              <li>the support you want is on the list of approved registration groups</li>
              <li>any extra conditions placed on the registration.</li>
            </ul>
            <p>
              The second point matters. A provider can be registered for some supports and not others. Our own entry, for example,
              does not include supported independent living, so we do not offer it.
            </p>
          </>
        ),
      },
      {
        id: 'ask',
        heading: 'Questions worth asking',
        body: (
          <>
            <h3>About the support</h3>
            <ul>
              <li>Who will support me, and can I meet them first?</li>
              <li>What happens if my usual worker is sick or on leave?</li>
              <li>Can I say no to a worker, or ask for someone different?</li>
              <li>Have you supported someone with needs like mine?</li>
            </ul>
            <h3>About the money</h3>
            <ul>
              <li>What is the hourly price on weekdays, evenings, weekends and public holidays?</li>
              <li>Do you charge for travel, notes or meetings?</li>
              <li>What does it cost if I cancel, and how much notice do you need?</li>
            </ul>
            <h3>About safety</h3>
            <ul>
              <li>Do your workers have an NDIS Worker Screening clearance?</li>
              <li>How do I make a complaint, and who deals with it?</li>
              <li>What do you do when something goes wrong?</li>
            </ul>
          </>
        ),
      },
      {
        id: 'signs',
        heading: 'When to slow down',
        body: (
          <>
            <p>Take more time, or walk away, if a provider:</p>
            <ul>
              <li>pushes you to sign on the spot, or will not let you take the agreement home</li>
              <li>offers gifts or money for signing up</li>
              <li>will not put prices in writing</li>
              <li>says you must use them for all of your supports</li>
              <li>asks for your myGov password.</li>
            </ul>
            <p>
              You can raise a concern about any provider with the NDIS Commission on{' '}
              <a href={helplines.ndisCommission.href}>{helplines.ndisCommission.phone}</a>.
            </p>
          </>
        ),
      },
      {
        id: 'after',
        heading: 'After you choose',
        body: (
          <p>
            Get a written <Link to="/guides/ndis-service-agreements">service agreement</Link> before support starts. Then check in
            with yourself after a few weeks. If it is not working, tell the provider first if you feel able to. You can also{' '}
            <Link to="/guides/how-to-change-ndis-providers">change providers</Link>.
          </p>
        ),
      },
    ],
    sources: [
      register,
      {
        label: 'Mandatory registration for supported independent living, NDIS Quality and Safeguards Commission',
        url: 'https://www.ndiscommission.gov.au/about-us/ndis-commission-reform-hub/mandatory-registration/mandatory-registration-SIL',
      },
    ],
  },

  'how-to-change-ndis-providers': {
    short: [
      'You can change providers for any reason.',
      'Check the notice period in your service agreement first.',
      'Line up the new provider before you end the old support, so there is no gap.',
    ],
    sections: [
      {
        id: 'can-i',
        heading: 'Can I change providers?',
        body: (
          <p>
            Yes, for any reason. You do not have to justify it to your old provider. What you do need to check is your service
            agreement, because it sets out how much notice you give.
          </p>
        ),
      },
      {
        id: 'steps',
        heading: 'Six steps',
        body: (
          <ol>
            <li>
              <strong>Find the notice period.</strong> It is in your current service agreement, sometimes under "ending this
              agreement" or "cancellation".
            </li>
            <li>
              <strong>Line up the new provider first.</strong> Meet them, agree on days and times, and make sure they can start when
              the old support stops.
            </li>
            <li>
              <strong>Give notice in writing.</strong> A short email is enough. Say the last day you want support, and keep a copy.
            </li>
            <li>
              <strong>Sort out the last invoices.</strong> Ask for a final one, and check it against the support you received.
            </li>
            <li>
              <strong>Tell the people who help run your plan.</strong> That may be your support coordinator, plan manager or local
              area coordinator. If the NDIA manages your funding, the old provider's service booking may need to end before the new
              one can start.
            </li>
            <li>
              <strong>Sign the new agreement.</strong> Read it before support begins.
            </li>
          </ol>
        ),
      },
      {
        id: 'notice',
        heading: 'A notice you can copy',
        body: (
          <blockquote className="mt-4 border-l-4 border-tone-500 bg-tone-50 p-5 text-gray-900">
            Hello. I am ending my service agreement with you. My last day of support will be [date], which gives you the notice in
            our agreement. Please send my final invoice, and tell me if there is anything you need from me. Thank you, [your name]
          </blockquote>
        ),
      },
      {
        id: 'handover',
        heading: 'What to pass on',
        body: (
          <>
            <p>
              Your information is yours to share. With your permission, a good handover covers your routines, how you like to
              communicate, anything that keeps you safe, and what has not worked before.
            </p>
            <p>
              If you left because something went wrong, you can still complain, even after you have moved. See{' '}
              <Link to="/feedback-and-complaints">how to make a complaint</Link>.
            </p>
          </>
        ),
      },
    ],
    sources: [
      {
        label: 'How to change providers, National Disability Insurance Agency',
        url: 'https://www.ndis.gov.au/participants/working-providers/paying-supports/how-change-providers',
      },
    ],
  },

  'ndis-prices-2026-27': {
    short: [
      'The national limit for standard weekday daytime support is $73.58 an hour.',
      'Evenings, weekends and public holidays have higher limits.',
      'A limit is the most you can be charged, not a set fee.',
    ],
    sections: [
      {
        id: 'support-workers',
        heading: 'Support worker price limits',
        body: (
          <>
            <p>
              These national limits apply to standard one-to-one personal care and community access. They are the most that can be
              charged where a limit applies. They are not a set fee, and they are not a quote from Eclipsecare.
            </p>
            <Table
              caption="National price limits per hour, 2026-27"
              head={['When', 'Personal care', 'Community access']}
              rows={[
                ['Weekday daytime', '$73.58', '$73.58'],
                ['Weekday evening', '$81.07', '$81.07'],
                ['Weekday night', '$82.57', 'Not listed'],
                ['Saturday', '$103.54', '$103.54'],
                ['Sunday', '$133.50', '$133.50'],
                ['Public holiday', '$163.46', '$163.46'],
              ]}
            />
            <p>A night-time sleepover for personal care has a limit of $311.79 for the night.</p>
          </>
        ),
      },
      {
        id: 'other',
        heading: 'Other common supports',
        body: (
          <Table
            caption="National price limits per hour for other supports, 2026-27"
            head={['Support', 'Limit']}
            rows={[
              ['Skill development and training, including public transport training', '$73.58'],
              ['House cleaning and other household activities', '$60.10'],
              ['House or yard maintenance', '$59.01'],
              ['Support coordination level 1: support connection', '$80.06'],
              ['Support coordination level 2: coordination of supports', '$100.14'],
            ]}
          />
        ),
      },
      {
        id: 'remote',
        heading: 'Remote areas and other differences',
        body: (
          <>
            <p>
              Limits are higher in remote and very remote areas. Group activities, and support for people with more complex needs,
              can be priced differently.
            </p>
            <p>
              From 1 January 2027, lower limits apply to some supports from unregistered providers when your funding is plan-managed.
              They do not apply to registered providers.
            </p>
          </>
        ),
      },
      {
        id: 'who',
        heading: 'Do the limits apply to me?',
        body: (
          <p>
            They apply if your funding is managed by the NDIA or a plan manager. If you manage your own funding, you can agree on a
            different price, but it still comes out of your budget. See{' '}
            <Link to="/guides/ndis-plan-management-options">how the three options compare</Link>.
          </p>
        ),
      },
      {
        id: 'check',
        heading: 'Checking what you are charged',
        body: (
          <ul>
            <li>Ask for the price of each support in writing before you agree.</li>
            <li>Ask about travel, cancellations and any other charges.</li>
            <li>Compare each invoice with the days and times you had support.</li>
            <li>If the price changes, the provider needs your agreement first.</li>
          </ul>
        ),
      },
    ],
    sources: [
      { label: 'NDIS Pricing Schedule 2026-27, effective 1 July 2026, National Disability Insurance Agency', url: pricing.url },
      changesPage,
    ],
  },

  'ndis-plan-management-options': {
    short: [
      'Self-managed: the most control, and you do the paperwork.',
      'Plan-managed: someone else pays the bills, and you keep a wide choice of providers.',
      'NDIA-managed: the least paperwork, but registered providers only.',
    ],
    sections: [
      {
        id: 'compare',
        heading: 'The three options compared',
        body: (
          <>
            <Table
              caption="Ways to manage NDIS funding"
              head={['What to compare', 'Self-managed', 'Plan-managed', 'NDIA-managed']}
              rows={[
                ['Who pays providers', 'You do, then claim the money from your plan', 'Your plan manager', 'The NDIA'],
                ['Who keeps the records', 'You', 'Your plan manager', 'The NDIA'],
                ['Providers you can use', 'Registered or unregistered, for most supports', 'Registered or unregistered, for most supports', 'Registered only'],
                ['Do price limits apply?', 'No, but you must stay within your budget', 'Yes', 'Yes'],
              ]}
            />
            <p>
              You can mix them. For example, you might manage one budget yourself and leave another with the NDIA. Some supports,
              such as supported independent living, need a registered provider however your funding is managed.
            </p>
          </>
        ),
      },
      {
        id: 'which',
        heading: 'Which one suits you?',
        body: (
          <>
            <h3>Self-managed</h3>
            <p>The most control and the most paperwork. It suits people who are comfortable keeping records and paying bills on time.</p>
            <h3>Plan-managed</h3>
            <p>Someone else handles invoices and budgets, and you still have a wide choice of providers.</p>
            <h3>NDIA-managed</h3>
            <p>The least paperwork. The trade-off is that you can only use registered providers.</p>
          </>
        ),
      },
      {
        id: 'changes',
        heading: 'What changes in 2027',
        body: (
          <ul>
            <li>From 1 January 2027, some unregistered providers will have lower price limits for plan-managed funding.</li>
            <li>From 1 July 2027, registration of providers of higher-risk supports starts to roll out, finishing by December 2030.</li>
            <li>
              From 1 October 2027, plan managers must be on a list approved by the Government. If yours is not on it, you have six
              months to move.
            </li>
          </ul>
        ),
      },
      {
        id: 'eclipsecare',
        heading: 'Using Eclipsecare',
        body: (
          <p>
            Eclipsecare is a registered provider, so you can use us with any of the three. We do not provide plan management
            ourselves. To change how your funding is managed, contact the NDIA on{' '}
            <a href={helplines.ndia.href}>{helplines.ndia.phone}</a>.
          </p>
        ),
      },
    ],
    sources: [
      {
        label: 'Guide to your management options, National Disability Insurance Agency',
        url: 'https://www.ndis.gov.au/participants/using-your-funding/plan-implementation-meeting/guide-your-management-options',
      },
      changesPage,
    ],
  },

  'ndis-service-agreements': {
    short: [
      'A service agreement says what support you get, what it costs and how to end it.',
      'Read the parts about cancellations and notice twice.',
      'You can take it home and ask for changes before you sign.',
    ],
    sections: [
      {
        id: 'what',
        heading: 'What a service agreement is',
        body: (
          <p>
            It is a written agreement between you and a provider. It says what support you will get, what it costs and what each of
            you can expect. It is separate from your NDIS plan, but it should match what your plan funds.
          </p>
        ),
      },
      {
        id: 'covers',
        heading: 'What it should cover',
        body: (
          <ul>
            <li>your name and the provider's, with contact details</li>
            <li>each support, with how, when and where it will be delivered</li>
            <li>the price of each support, and any extra charges such as travel</li>
            <li>the start date, the end date and when it will be reviewed</li>
            <li>what the provider must do, and what you are asked to do</li>
            <li>what happens when either of you cancels</li>
            <li>how to change or end the agreement, and how much notice to give</li>
            <li>how to make a complaint.</li>
          </ul>
        ),
      },
      {
        id: 'twice',
        heading: 'The parts to read twice',
        body: (
          <>
            <h3>Cancellations</h3>
            <p>How much notice do you need to give, and what are you charged if you give less? What happens if the provider cancels?</p>
            <h3>Ending the agreement</h3>
            <p>Look for the notice period. A long one makes it harder to leave if things are not working.</p>
            <h3>Price changes</h3>
            <p>Changes to an agreement need to be discussed with you, and you need to agree to them.</p>
            <h3>Hours each week</h3>
            <p>Multiply the hours by the price and the number of weeks. Check that it fits inside your budget for the whole plan.</p>
          </>
        ),
      },
      {
        id: 'before',
        heading: 'Before you sign',
        body: (
          <>
            <p>
              You can take it home, ask someone you trust to read it, and ask for changes. You can also ask for it in a format that
              works for you. Keep a signed copy.
            </p>
            <p>
              Read about <Link to="/getting-started">how we set up an agreement with you</Link> and{' '}
              <Link to="/your-rights">your rights as a participant</Link>.
            </p>
          </>
        ),
      },
    ],
    sources: [
      {
        label: 'How to make a service agreement, National Disability Insurance Agency',
        url: 'https://www.ndis.gov.au/participants/working-providers/arranging-supports/how-make-service-agreement',
      },
      { label: 'NDIS Pricing Schedule 2026-27, National Disability Insurance Agency', url: pricing.url },
    ],
  },

  'support-coordinator-lac-plan-manager': {
    short: [
      'A support coordinator helps you find and organise supports.',
      'A local area coordinator links you with the NDIS and your community.',
      'A plan manager pays your providers and tracks your budgets.',
    ],
    sections: [
      {
        id: 'short',
        heading: 'Who does what',
        body: (
          <Table
            caption="Three NDIS roles compared"
            head={['Role', 'What they do', 'How they are paid for']}
            rows={[
              ['Support coordinator', 'Helps you understand your plan, find providers and fix problems with your supports', 'From your plan, if it is funded there'],
              ['Local area coordinator (LAC)', 'Links you with the NDIS and with community services in your area', 'By the NDIS, not from your plan'],
              ['Plan manager', 'Pays your providers, tracks your budgets and sends you reports', 'From your plan, if it is funded there'],
            ]}
          />
        ),
      },
      {
        id: 'call',
        heading: 'Who to call for what',
        body: (
          <>
            <h3>"An invoice looks wrong."</h3>
            <p>Your plan manager, if you have one. Otherwise the provider that sent it.</p>
            <h3>"I cannot find a provider."</h3>
            <p>Your support coordinator. If you do not have one, your local area coordinator.</p>
            <h3>"My needs have changed and my plan is not enough."</h3>
            <p>
              Your support coordinator or local area coordinator can help you prepare. The decision is made by the NDIA, on{' '}
              <a href={helplines.ndia.href}>{helplines.ndia.phone}</a>.
            </p>
            <h3>"I am unhappy with my support."</h3>
            <p>
              The provider first, if you feel safe to. You can also go straight to the NDIS Commission on{' '}
              <a href={helplines.ndisCommission.href}>{helplines.ndisCommission.phone}</a>.
            </p>
          </>
        ),
      },
      {
        id: 'levels',
        heading: 'The three levels of support coordination',
        body: (
          <>
            <ol>
              <li>
                <strong>Support connection</strong> helps you understand your plan and connect with supports.
              </li>
              <li>
                <strong>Coordination of supports</strong> helps you put a mix of supports in place and keep it working.
              </li>
              <li>
                <strong>Specialist support coordination</strong> is for people whose situation is more complex.
              </li>
            </ol>
            <p>
              Eclipsecare provides levels 1 and 2. Read more about our{' '}
              <Link to="/services/support-coordination">support coordination</Link>.
            </p>
          </>
        ),
      },
      {
        id: 'changing',
        heading: 'What is changing',
        body: (
          <p>
            From 1 July 2028 the NDIA will pay chosen providers directly to run a new support coordination and connection service, so
            it will no longer come out of individual plans. From 1 October 2027, plan managers must be on a list approved by the
            Government. See the <Link to="/guides/ndis-changes-2026-2027">full list of dates</Link>.
          </p>
        ),
      },
    ],
    sources: [
      {
        label: 'What is a support coordinator, National Disability Insurance Agency',
        url: 'https://www.ndis.gov.au/participants/working-providers/support-coordinators-and-plan-managers/what-support-coordinator',
      },
      {
        label: 'What is an NDIS partner, National Disability Insurance Agency',
        url: 'https://www.ndis.gov.au/understanding-ndis/people-help-you/what-ndis-partner',
      },
      changesPage,
    ],
  },
};
