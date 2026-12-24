/**
 * The supports Eclipsecare offers.
 *
 * This list matches the registration groups on Eclipsecare's entry in the
 * NDIS Commission's provider register (read on 24 December 2026). Do not add a
 * service here unless the registration covers it.
 *
 * Supported independent living (SIL) is NOT on that entry. Since 1 July 2026 it
 * has needed its own registration group (0138), so it is not offered here.
 */

export type NeedKey = 'home' | 'out' | 'living' | 'skills' | 'plan';

export interface Service {
  slug: string;
  title: string;
  /** One line for cards and menus. */
  short: string;
  need: NeedKey;
  icon: 'personal' | 'home' | 'community' | 'transport' | 'living' | 'skills' | 'plan';
  intro: string;
  /** What the support can include. */
  examples: string[];
  /** Things worth knowing before starting. */
  goodToKnow: string[];
  /** Which part of an NDIS plan usually pays for it. */
  funding: string;
  /** Registration groups, as written on the NDIS provider register. */
  registrationGroups: string[];
  /** Browser tab and search result title: what people search for, then the name. */
  seoTitle: string;
  /** The text under the title in search results, about 120 to 160 characters. */
  seoDescription: string;
  /** Describes the page's picture, public/images/service-<slug>. */
  imageAlt: string;
  /** Opening paragraphs. */
  about: string[];
  questions: { question: string; answer: string }[];
  /** Related guides, by slug (see src/data/guides.ts). */
  guides: string[];
}

export const needs: { key: NeedKey; label: string; prompt: string }[] = [
  { key: 'home', label: 'Help at home', prompt: 'Support with personal care and the jobs that keep a household running.' },
  { key: 'out', label: 'Getting out and about', prompt: 'Support to see people, do the things you enjoy and get where you need to go.' },
  { key: 'living', label: 'Shared living', prompt: 'Support with daily life in a shared home, or on a short stay away.' },
  { key: 'skills', label: 'Building my skills', prompt: 'Practice and coaching to do more for yourself, at your own pace.' },
  { key: 'plan', label: 'Making my plan work', prompt: 'Help to understand your plan, line up services and manage big changes.' },
];

export const services: Service[] = [
  {
    slug: 'personal-care',
    title: 'Personal care',
    short: 'Help with showering, dressing, meals and daily routines.',
    need: 'home',
    icon: 'personal',
    intro:
      'Respectful, unhurried help with the personal parts of your day, done the way you like them done.',
    examples: [
      'Showering, bathing and getting dressed',
      'Grooming and personal hygiene',
      'Help at mealtimes',
      'Moving around your home safely',
      'Morning and bedtime routines',
      'Reminders to take your medication',
      'Overnight support, where your plan includes it',
    ],
    goodToKnow: [
      'You decide the times, the routine and how things are done.',
      'Tell us what matters to you in a support worker, such as gender, language or experience.',
      'If your needs change, tell us and we will review your supports with you.',
    ],
    funding: 'Usually paid for from the Core Supports budget in your NDIS plan (Assistance with Daily Life).',
    registrationGroups: ['Assistance with daily personal activities'],
    seoTitle: 'NDIS personal care: Sydney, Melbourne, QLD | Eclipsecare',
    seoDescription:
      'NDIS personal care from a registered provider: help with showering, dressing, meals, medication reminders and overnight support, done your way.',
    imageAlt: 'A step-free shower with grab rails and a shower chair, with folded towels on a stool.',
    about: [
      'Personal care is close, private support, so how it is done matters as much as what is done. Before anything starts we ask how you like your routine to run, what you prefer to do yourself and what you would like a worker to leave alone.',
      'Support can be a short visit in the morning, help at both ends of the day, or longer where your plan allows. It takes place in your home, or wherever you are staying.',
    ],
    questions: [
      {
        question: 'Can I ask for a particular kind of support worker?',
        answer:
          'Yes. Tell us what would make you comfortable, such as a worker\'s gender, language or experience. We will tell you honestly whether we can match it before you agree to start.',
      },
      {
        question: 'Can you help with medication?',
        answer:
          'We can help with day-to-day medication, such as reminders. Tell us what you take and how you manage it now, so we can agree on what help is right and write it down.',
      },
      {
        question: 'Were personal care budgets cut in October 2026?',
        answer:
          'No. The changes that began on 1 October 2026 apply to some community participation and daily living skills budgets. The Department of Health, Disability and Ageing says support at home with eating, dressing, toileting, laundry and cleaning is not affected.',
      },
    ],
    guides: ['ndis-prices-2026-27', 'ndis-service-agreements'],
  },
  {
    slug: 'household-tasks',
    title: 'Help around the home',
    short: 'Cleaning, laundry, meals and keeping your home in order.',
    need: 'home',
    icon: 'home',
    intro: 'Practical help with the household jobs that are hard to manage because of your disability.',
    examples: [
      'Cleaning and tidying',
      'Laundry and changing linen',
      'Preparing meals',
      'Keeping the kitchen and bathroom safe to use',
      'Basic yard and garden upkeep',
    ],
    goodToKnow: [
      'We can do a job for you, or do it with you if you want to build the skill.',
      'Household help is for tasks you cannot do because of your disability. We can talk through what your plan covers.',
    ],
    funding: 'Usually paid for from the Core Supports budget in your NDIS plan (Assistance with Daily Life).',
    registrationGroups: ['Household Tasks'],
    seoTitle: 'NDIS household help: Sydney, Melbourne, QLD | Eclipsecare',
    seoDescription:
      'Help with cleaning, laundry, meals and basic garden upkeep from a registered NDIS provider. What is included, how it is paid for and what it can cost.',
    imageAlt: 'A basket of folded linen on a laundry bench, with washing on the line outside.',
    about: [
      'When cleaning, washing or cooking takes more out of you than it should, regular help can keep your home safe and leave you energy for other things.',
      'We agree on a list of jobs with you, how often they need doing and the products or methods you prefer. You can change the list as you go.',
    ],
    questions: [
      {
        question: 'Will the NDIS pay for a cleaner?',
        answer:
          'It can, when the cleaning is something you cannot do because of your disability and your plan has funding for it. If you share your home, the NDIS may also look at what the other people in the household would usually do.',
      },
      {
        question: 'What is the price limit for cleaning?',
        answer:
          'In the 2026-27 NDIS Pricing Schedule the national limit for house cleaning and other household activities is $60.10 an hour, and for house or yard maintenance it is $59.01 an hour. A limit is the most that can be charged where it applies. Your own price is written in your service agreement.',
      },
      {
        question: 'Can I do the jobs with the worker?',
        answer:
          'Yes. If you want to build the skill, we can work alongside you instead of doing it for you.',
      },
    ],
    guides: ['ndis-prices-2026-27', 'choosing-an-ndis-provider'],
  },
  {
    slug: 'community-participation',
    title: 'Community and social activities',
    short: 'Support to see friends, follow interests and try new things.',
    need: 'out',
    icon: 'community',
    intro: 'Support to get out, see people and do the things that matter to you, one to one or in a group.',
    examples: [
      'Catching up with friends and family',
      'Sport, hobbies and interests',
      'Classes, clubs and community groups',
      'Events, outings and day trips',
      'Volunteering',
      'Group activities with other people',
    ],
    goodToKnow: [
      'You choose the activity. We help with planning, getting there and support while you are there.',
      'Activities can be one to one or shared with others, depending on what you want and what your plan covers.',
    ],
    funding:
      'Usually paid for from the Core Supports budget in your NDIS plan (Assistance with Social, Economic and Community Participation).',
    registrationGroups: ['Participation in Community, Social and Civic Activities', 'Group and Centre Based Activities', 'Innovative Community Participation'],
    seoTitle: 'NDIS community participation: Sydney, Melbourne and QLD',
    seoDescription:
      'Support to see friends, join groups and follow your interests, one to one or in a group. How community participation funding works after October 2026.',
    imageAlt: 'A community garden with raised beds along a wide, step-free path.',
    about: [
      'Community participation is about your life outside home: the people you want to see, the things you like doing and the places you want to feel part of.',
      'A support worker can help you plan, travel with you, and give as much or as little help as you want once you are there. Some people want company the whole time. Others want someone nearby while they get on with it.',
    ],
    questions: [
      {
        question: 'Has funding for community participation changed?',
        answer:
          'Yes. From 1 October 2026 the Government began reducing budgets for social, economic and community participation supports by 50 per cent. It happens when a plan is approved, reassessed or, from 1 February 2027, renewed. Until then your current plan stays as it is.',
      },
      {
        question: 'How can I make a smaller budget go further?',
        answer:
          'Think about which activities matter most, whether some could be shared in a group, and which ones you could do with less help over time. We can work through the options with you.',
      },
      {
        question: 'Can you pay for my tickets or membership?',
        answer:
          'NDIS funding is mainly for the support you need to take part. Everyday costs such as tickets and food are usually yours to pay. Ask us or the NDIA if you are not sure about something in your plan.',
      },
    ],
    guides: ['ndis-changes-2026-2027', 'ndis-prices-2026-27'],
  },
  {
    slug: 'transport',
    title: 'Travel and transport',
    short: 'Getting to appointments, work, study and activities.',
    need: 'out',
    icon: 'transport',
    intro: 'Support to get where you need to go when you cannot use public transport without help.',
    examples: [
      'Medical and therapy appointments',
      'Work, study and training',
      'Shopping and errands',
      'Social and community activities',
      'A support worker travelling with you',
    ],
    goodToKnow: [
      'How transport is paid for depends on your plan. We go through it with you before you book anything.',
    ],
    funding: 'Depends on your plan. It is often paid for from transport funding in your Core Supports budget.',
    registrationGroups: ['Assistance with travel/transport arrangements'],
    seoTitle: 'NDIS transport: Sydney, Melbourne, QLD | Eclipsecare',
    seoDescription:
      'Support to get to appointments, work, study and activities when you cannot use public transport without help. How NDIS transport funding works.',
    imageAlt: 'A bus shelter with a bench beside a step-free footpath.',
    about: [
      'Getting somewhere can be the hardest part of doing it. We can support you to travel to appointments, work, study and the things you enjoy.',
      'If you would like to travel more independently, we can also practise a route with you until you feel confident. That is part of building everyday skills.',
    ],
    questions: [
      {
        question: 'What should I tell you before a trip?',
        answer:
          'Where you are going, when you need to arrive, any mobility equipment you use, and whether you want someone to stay with you. We will tell you whether we can do it before you rely on us.',
      },
      {
        question: 'Is transport charged separately?',
        answer:
          'Sometimes. It depends on your plan and the kind of trip. We explain any travel charges first, and they are written in your service agreement.',
      },
      {
        question: 'Can I learn to use public transport?',
        answer:
          'Yes. The NDIS lists public transport training as a skill development support. See our page on building everyday skills.',
      },
    ],
    guides: ['ndis-prices-2026-27', 'ndis-service-agreements'],
  },
  {
    slug: 'shared-living-and-short-stays',
    title: 'Shared living and short stays',
    short: 'Help with daily tasks in a shared home or on a short stay.',
    need: 'living',
    icon: 'living',
    intro: 'Help with daily life when you share a home with other people, or stay somewhere else for a short time.',
    examples: [
      'Support with daily tasks in a shared or group home',
      'Building household routines and skills',
      'Support to get along with housemates',
      'Short stays away from home (short term accommodation, sometimes called respite)',
    ],
    goodToKnow: [
      'We talk with you, and with the people who support you, about how you want your days to run.',
      'Your plan needs funding that covers this kind of support. We check that with you first.',
    ],
    funding: 'Depends on your plan. It is usually paid for from the Core Supports budget (Assistance with Daily Life).',
    registrationGroups: ['Assistance with daily life tasks in a group or shared living arrangement'],
    seoTitle: 'NDIS shared living and short stays | Eclipsecare',
    seoDescription:
      'Support with daily life in a shared home, and short stays away from home, from a registered NDIS provider. What is included and what we do not offer.',
    imageAlt: 'A round dining table with four mugs and a bowl of fruit in a sunny kitchen.',
    about: [
      'Living with other people works best when everyone knows what help is coming, and when. We can support you with daily tasks in a shared or group home, or during a short stay away from your usual home.',
      'This is not supported independent living (SIL), which is a package for people who need support at all times or for most of the day. SIL providers must be registered for it, and Eclipsecare is not currently registered to deliver it.',
    ],
    questions: [
      {
        question: 'What is the difference between this and SIL?',
        answer:
          'SIL is a package of home and living support, managed by one provider, for people who need help at all times or for most of the day. A few hours of support a day or week is not SIL. If you need SIL, look for a provider whose entry on the NDIS provider register includes it.',
      },
      {
        question: 'Do you provide the house?',
        answer:
          'No. This is support with daily life, not housing. Rent and everyday living costs are separate.',
      },
      {
        question: 'Can I use my plan for a short stay?',
        answer:
          'It depends on what your plan funds and why you need the stay. Talk to us, your support coordinator or the NDIA before you book anything.',
      },
    ],
    guides: ['choosing-an-ndis-provider', 'support-coordinator-lac-plan-manager'],
  },
  {
    slug: 'life-skills',
    title: 'Building everyday skills',
    short: 'Practise cooking, budgeting, travel and other skills.',
    need: 'skills',
    icon: 'skills',
    intro: 'Coaching and practice to do more for yourself, one step at a time.',
    examples: [
      'Planning and cooking meals',
      'Budgeting and handling money',
      'Using public transport',
      'Communication and social skills',
      'Looking after your home',
      'Feeling confident out in the community',
    ],
    goodToKnow: [
      'We start with the goals in your plan that matter most to you.',
      'You set the pace. Skills are practised in real situations, at home and out in the community.',
    ],
    funding: 'Usually paid for from the Capacity Building budget in your NDIS plan.',
    registrationGroups: ['Development of daily living and life skills'],
    seoTitle: 'NDIS life skills: Sydney, Melbourne, QLD | Eclipsecare',
    seoDescription:
      'Practise cooking, budgeting, public transport and other everyday skills with support from a registered NDIS provider, at your pace and in real settings.',
    imageAlt: 'A kitchen bench set up for cooking, with chopped vegetables and easy-grip utensils.',
    about: [
      'Some support is about doing a task for you. This support is about helping you do more of it yourself.',
      'We pick one or two skills that would make a real difference, break them into steps and practise them where you will use them: your own kitchen, your local shops, your usual bus stop. We look at how it is going with you and change the plan when something is not working.',
    ],
    questions: [
      {
        question: 'Has funding for daily living skills changed?',
        answer:
          'Yes. From 1 October 2026 the Government began reducing budgets for improved daily living skills supports by 10 per cent. It happens when a plan is approved, reassessed or, from 1 February 2027, renewed.',
      },
      {
        question: 'Is this therapy?',
        answer:
          'No. We do not provide therapy. If you see a therapist, we can help you practise what you are working on with them between sessions.',
      },
      {
        question: 'How long does it take to learn a skill?',
        answer:
          'It is different for everyone, so we do not promise a time. We agree on what progress would look like and check in with you regularly.',
      },
    ],
    guides: ['ndis-changes-2026-2027', 'choosing-an-ndis-provider'],
  },
  {
    slug: 'support-coordination',
    title: 'Support coordination and life changes',
    short: 'Help to understand your plan and set up your supports.',
    need: 'plan',
    icon: 'plan',
    intro:
      'Help to understand your NDIS plan, connect with the right services and keep everything working together.',
    examples: [
      'Explaining your plan and budgets in plain language',
      'Finding and connecting you with providers and community services',
      'Setting up service agreements and bookings',
      'Sorting out problems with your supports',
      'Getting ready for a plan reassessment',
      'Planning for big changes, such as leaving school or moving home',
    ],
    goodToKnow: [
      'You choose your providers. If we coordinate your supports, you are free to use any provider, not only Eclipsecare.',
      'We provide support connection and coordination of supports. We do not provide specialist support coordination.',
    ],
    funding: 'Usually paid for from the Capacity Building budget in your NDIS plan (Support Coordination).',
    registrationGroups: ['Assistance in coordinating or managing life stages, transitions and supports'],
    seoTitle: 'NDIS support coordination: Sydney, Melbourne and QLD',
    seoDescription:
      'Help to understand your NDIS plan, find providers and set up supports. Support connection and coordination of supports from a registered provider.',
    imageAlt: 'A kitchen table with an open notebook, a folder and two cups of tea.',
    about: [
      'An NDIS plan can be hard to turn into actual support. A support coordinator helps you read it, find people to deliver it, and sort out problems along the way.',
      'The aim is for you to feel more confident running your plan yourself over time. Support coordination has to be funded in your plan before we can provide it.',
    ],
    questions: [
      {
        question: 'Do I have to use Eclipsecare for my other supports?',
        answer:
          'No. You choose your providers. If we coordinate your supports we will tell you when Eclipsecare is one of the options, and give you others to compare.',
      },
      {
        question: 'Which levels of support coordination do you provide?',
        answer:
          'Level 1, support connection, and level 2, coordination of supports. We do not provide level 3, specialist support coordination.',
      },
      {
        question: 'Is support coordination ending?',
        answer:
          'It is changing. The Government says that from 1 July 2028 support coordination will no longer be paid for from individual plans. The NDIA will fund chosen providers directly to run a new service, and people will be helped to move across. Until then it can still be funded in your plan.',
      },
    ],
    guides: ['support-coordinator-lac-plan-manager', 'ndis-changes-2026-2027'],
  },
];

export const servicePath = (slug: string) => `/services/${slug}`;
