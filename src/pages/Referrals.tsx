import React from 'react';
import { Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import EnquiryForm from '../components/EnquiryForm';
import { Link } from 'react-router-dom';
import { optional, site } from '../config/site';

const helpful = [
  "The participant's first name and the area they live in",
  'The supports they are looking for',
  'How their funding is managed',
  'When they would like to start',
];

/** The facts a referrer checks first. Lines without a value are left out. */
const glance: { label: string; value: React.ReactNode }[] = [
  {
    label: 'Supports',
    value: (
      <>
        Personal care, household tasks, community access, transport, supported independent living, life skills and support
        coordination.{' '}
        <Link to="/services" className="link">
          See details
        </Link>
      </>
    ),
  },
  { label: 'Funding', value: 'NDIA-managed, plan-managed and self-managed' },
  { label: 'Where', value: optional.referrerInfo.serviceArea },
  { label: 'Who', value: optional.referrerInfo.ageGroups },
  { label: 'Availability', value: optional.referrerInfo.availability },
  { label: 'Contact', value: optional.referrerInfo.contactName },
  { label: 'Registration', value: `Registered NDIS provider ${site.ndisRegistrationNumber}` },
].filter((row) => row.value);

function Referrals() {
  return (
    <>
      <PageHeader
        title="Make a referral"
        intro="For support coordinators, local area coordinators, plan managers, families and carers. It takes a couple of minutes, and you do not need the participant's plan to hand."
      />

      <div className="page-container grid gap-x-16 gap-y-12 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">
        <div className="self-start lg:sticky lg:top-28">
          <section className="panel mb-10" aria-labelledby="glance-heading">
            <h2 id="glance-heading" className="text-xl font-bold text-gray-900">
              At a glance
            </h2>
            <dl className="mt-3 divide-y divide-gray-300">
              {glance.map((row) => (
                <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr] sm:gap-4">
                  <dt className="font-semibold text-gray-600">{row.label}</dt>
                  <dd className="text-gray-900">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="next-heading">
            <h2 id="next-heading" className="text-2xl font-bold text-gray-900">
              What happens next
            </h2>
            <ol className="mt-5 list-decimal space-y-3 pl-6 text-lg text-gray-800 marker:font-bold marker:text-primary-700">
              <li>We call or email you to talk about what the participant is looking for.</li>
              <li>We tell you whether we can help and when we could start.</li>
              <li>If everyone is happy to go ahead, we arrange a first conversation with the participant.</li>
            </ol>
          </section>

          <section className="mt-10" aria-labelledby="helpful-heading">
            <h2 id="helpful-heading" className="text-2xl font-bold text-gray-900">
              Useful to tell us
            </h2>
            <ul className="mt-5 list-disc space-y-2 pl-6 text-gray-800 marker:text-primary-500">
              {helpful.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-5 text-gray-700">
              Please do not send plans, reports or health details through this form. We will ask for what we need once the
              participant has agreed.
            </p>
          </section>

          <div className="panel mt-10">
            <h2 className="text-xl font-bold text-gray-900">Rather talk it through?</h2>
            <a href={site.phoneHref} className="btn-secondary mt-4">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {site.phone}
            </a>
          </div>
        </div>

        <section id="message" tabIndex={-1} className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-10" aria-labelledby="referral-form-heading">
          <h2 id="referral-form-heading" className="section-heading">
            Referral details
          </h2>
          <p className="mb-8 mt-3 text-gray-700">Only your name, a way to reply and the participant's first name are needed.</p>
          <EnquiryForm variant="referral" />
        </section>
      </div>
    </>
  );
}

export default Referrals;
