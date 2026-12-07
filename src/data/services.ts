/**
 * The supports Eclipsecare offers.
 *
 * This list matches the registration groups on Eclipsecare's entry in the
 * NDIS Commission's provider register (checked December 2026). Do not add a
 * service here unless the registration covers it.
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
}

export const needs: { key: NeedKey; label: string; prompt: string }[] = [
  { key: 'home', label: 'Help at home', prompt: 'Support with personal care and the jobs that keep a household running.' },
  { key: 'out', label: 'Getting out and about', prompt: 'Support to see people, do the things you enjoy and get where you need to go.' },
  { key: 'living', label: 'A home with support', prompt: 'Day-to-day support where you live, in your own place or a shared home.' },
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
    registrationGroups: ['Assist-Personal Activities'],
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
    registrationGroups: ['Participate Community', 'Group/Centre Activities', 'Innov Community Participation'],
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
    registrationGroups: ['Assist-Travel/Transport'],
  },
  {
    slug: 'supported-independent-living',
    title: 'Supported independent living',
    short: 'Day-to-day support in your own home or a shared home.',
    need: 'living',
    icon: 'living',
    intro:
      'Help with daily life where you live, so you can be as independent as possible. Often called SIL.',
    examples: [
      'Support with daily tasks in your own home or a shared home',
      'Overnight support',
      'Building household routines and skills',
      'Support to get along with housemates',
      'Short stays away from home (short term accommodation, sometimes called respite)',
    ],
    goodToKnow: [
      'Supported independent living has to be approved in your NDIS plan before it can start.',
      'If it is not in your plan yet, your planner, local area coordinator or support coordinator can explain how to ask for it.',
      'We talk with you, and with the people who support you, about how you want your home to run.',
    ],
    funding: 'Paid for from home and living funding in your NDIS plan.',
    registrationGroups: ['Supported Independent Living', 'Daily Tasks/Shared Living'],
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
    registrationGroups: ['Development-Life Skills'],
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
    registrationGroups: ['Assist-Life Stage, Transition'],
  },
];

export const servicePath = (slug: string) => `/services/${slug}`;
