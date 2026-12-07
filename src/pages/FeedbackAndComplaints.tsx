import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Steps from '../components/Steps';
import FeedbackForm from '../components/FeedbackForm';
import { helplines, site } from '../config/site';

const whatHappens = [
  { title: 'We let you know we have it', text: 'We confirm we have received your complaint and tell you who is looking into it.' },
  { title: 'We listen', text: 'We ask what happened and what you would like to see change. You can have a support person with you.' },
  { title: 'We look into it', text: 'We find out what went wrong and keep you up to date while we do.' },
  { title: 'We tell you the outcome', text: 'We explain what we found and what we are doing about it. If you are not satisfied, we tell you where else you can go.' },
];

function FeedbackAndComplaints() {
  return (
    <>
      <PageHeader
        title="Feedback and complaints"
        intro="If something is not right, we want to know. Making a complaint does not affect your supports, and you can complain without giving your name."
      />

      <div className="page-container py-14 lg:py-20">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <section aria-labelledby="tell-heading">
            <h2 id="tell-heading" className="section-heading">
              Tell us
            </h2>
            <p className="section-intro">Use whichever way is easiest. Someone else can contact us for you.</p>
            <dl className="fact-list mt-6 sm:[&>div]:grid-cols-[7rem_1fr]">
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={site.phoneHref} className="link text-xl">
                    {site.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`${site.emailHref}?subject=Feedback%20or%20complaint`} className="link break-all">
                    {site.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Online</dt>
                <dd>
                  <a href="#feedback-form" className="link">
                    Use the feedback form on this page
                  </a>
                </dd>
              </div>
              <div>
                <dt>In person</dt>
                <dd>Tell your support worker, or ask to speak with a manager.</dd>
              </div>
              <div>
                <dt>In writing</dt>
                <dd>
                  {site.legalName}, {site.address.street}, {site.address.suburb} {site.address.state} {site.address.postcode}
                </dd>
              </div>
            </dl>
          </section>

          <section className="panel self-start" aria-labelledby="commission-heading">
            <h2 id="commission-heading" className="text-2xl font-bold text-gray-900">
              Or go straight to the NDIS Commission
            </h2>
            <p className="mt-3 text-gray-800">
              The NDIS Quality and Safeguards Commission is the independent regulator. You do not have to complain to us first.
            </p>
            <dl className="mt-5 space-y-2 text-gray-900">
              <div>
                <dt className="inline font-semibold">Phone: </dt>
                <dd className="inline">
                  <a href={helplines.ndisCommission.href} className="link">
                    {helplines.ndisCommission.phone}
                  </a>{' '}
                  ({helplines.ndisCommission.hours})
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold">TTY: </dt>
                <dd className="inline">{helplines.ndisCommission.tty}</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Online: </dt>
                <dd className="inline">
                  <a href={helplines.ndisCommission.complaintsUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1.5">
                    Make a complaint to the NDIS Commission
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-gray-800">
              The Commission can arrange an interpreter. Complaints about the NDIA or decisions about your plan go to the NDIA on{' '}
              <a href={helplines.ndia.href} className="link">
                {helplines.ndia.phone}
              </a>
              .
            </p>
          </section>
        </div>

        <section id="feedback-form" tabIndex={-1} className="mt-20" aria-labelledby="form-heading">
          <div className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-10">
            <h2 id="form-heading" className="section-heading">
              Give feedback online
            </h2>
            <p className="mb-8 mt-3 text-lg text-gray-700">
              Compliments, suggestions and complaints are all welcome. You do not have to give your name.
            </p>
            <FeedbackForm />
          </div>
        </section>

        <section className="mt-20" aria-labelledby="happens-heading">
          <h2 id="happens-heading" className="section-heading">
            What happens when you complain to us
          </h2>
          <div className="mt-10">
            <Steps steps={whatHappens} />
          </div>
        </section>

        <section className="mt-20 max-w-3xl" aria-labelledby="support-heading">
          <h2 id="support-heading" className="section-heading">
            Help to make a complaint
          </h2>
          <p className="mt-5 text-lg text-gray-800">
            A family member, friend or independent advocate can help you, or make the complaint for you. For free advocacy support
            by phone, call the {helplines.advocacy.name} on{' '}
            <a href={helplines.advocacy.href} className="link">
              {helplines.advocacy.phone}
            </a>
            .
          </p>
          <p className="mt-4 text-lg text-gray-800">
            To report abuse or neglect of a person with disability, call the {helplines.abuseHotline.name} on{' '}
            <a href={helplines.abuseHotline.href} className="link">
              {helplines.abuseHotline.phone}
            </a>
            . If someone is in danger now, call{' '}
            <a href="tel:000" className="link">
              000
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}

export default FeedbackAndComplaints;
