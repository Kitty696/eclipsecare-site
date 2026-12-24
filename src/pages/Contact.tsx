import { Link } from 'react-router-dom';
import { CalendarDays, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import CalendlyButton from '../components/CalendlyButton';
import EnquiryForm from '../components/EnquiryForm';
import Faq, { commonQuestions } from '../components/Faq';
import { site } from '../config/site';

function Contact() {
  return (
    <>
      <PageHeader
        title="Contact us"
        intro="Call, book a time or send a message, whichever suits you. A first conversation is free, and you are welcome to bring a family member, carer or support coordinator."
      >
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href={site.phoneHref} className="btn-primary text-lg">
            <Phone className="h-5 w-5" aria-hidden="true" />
            Call {site.phone}
          </a>
          <CalendlyButton className="btn-secondary text-lg">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            Book a free consultation
          </CalendlyButton>
        </div>
      </PageHeader>

      <div className="page-container grid gap-x-16 gap-y-12 py-14 lg:grid-cols-[1.2fr_0.8fr] lg:py-20">
        <section id="message" tabIndex={-1} className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg sm:p-10" aria-labelledby="message-heading">
          <h2 id="message-heading" className="section-heading">
            Send us a message
          </h2>
          <p className="mb-8 mt-3 text-gray-700">Only your name and a way to reply are needed. We aim to reply within one business day.</p>
          <EnquiryForm />
        </section>

        <div className="space-y-10 self-start">
          <aside className="callout-urgent p-6" aria-labelledby="urgent-heading">
            <h2 id="urgent-heading" className="text-xl font-bold text-error-800">
              In an emergency
            </h2>
            <p className="mt-2 text-gray-900">
              If someone's life or safety is at risk, call{' '}
              <a href="tel:000" className="font-bold underline decoration-2">
                000
              </a>{' '}
              first.
            </p>
            <p className="mt-3">
              <Link to="/emergency" className="font-semibold text-error-800 underline decoration-2">
                See our emergency information
              </Link>
            </p>
          </aside>

          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className="text-2xl font-bold text-gray-900">
              Our details
            </h2>
            <dl className="fact-list mt-4 sm:[&>div]:grid-cols-[7rem_1fr]">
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
                  <a href={site.emailHref} className="link break-all">
                    {site.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Office</dt>
                <dd>
                  {site.address.street}
                  <br />
                  {site.address.suburb} {site.address.state} {site.address.postcode}
                  <span className="mt-1 block text-gray-600">{site.address.note}</span>
                </dd>
              </div>
              <div>
                <dt>Where we work</dt>
                <dd>{site.serviceArea}</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>
                  <ul className="space-y-1">
                    {site.hours.map((row) => (
                      <li key={row.days}>
                        <span className="block text-gray-900">{row.days}</span>
                        <span className="block text-gray-700">{row.time}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="otherways-heading">
            <h2 id="otherways-heading" className="text-2xl font-bold text-gray-900">
              Other ways to reach us
            </h2>
            <ul className="mt-3 space-y-3 text-gray-700">
              <li>
                <strong className="text-gray-900">Hard to hear or speak on the phone?</strong> Use the{' '}
                <a href="https://www.accesshub.gov.au/about-the-nrs" target="_blank" rel="noopener noreferrer" className="link">
                  National Relay Service
                </a>{' '}
                and give them our number.
              </li>
              <li>
                <strong className="text-gray-900">Need an interpreter?</strong> Tell us which language when you contact us, or call
                TIS National on{' '}
                <a href="tel:131450" className="link">
                  131 450
                </a>
                .
              </li>
            </ul>
            <p className="mt-3">
              <Link to="/accessibility" className="link">
                More accessibility help
              </Link>
            </p>
          </section>

          <section aria-labelledby="concern-heading">
            <h2 id="concern-heading" className="text-2xl font-bold text-gray-900">
              Not happy with something?
            </h2>
            <p className="mt-3 text-gray-700">
              We want to hear about it. See{' '}
              <Link to="/feedback-and-complaints" className="link">
                how to give feedback or make a complaint
              </Link>
              .
            </p>
          </section>
        </div>
      </div>

      <section className="bg-gray-50 py-14 lg:py-20" aria-labelledby="faq-heading">
        <div className="page-container grid gap-x-16 gap-y-8 lg:grid-cols-[0.7fr_1.3fr]">
          <h2 id="faq-heading" className="section-heading">
            Common questions
          </h2>
          <Faq items={commonQuestions} />
        </div>
      </section>
    </>
  );
}

export default Contact;
