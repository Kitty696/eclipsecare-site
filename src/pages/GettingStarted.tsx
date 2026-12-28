import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Steps, { gettingStartedSteps } from '../components/Steps';
import Faq, { commonQuestions } from '../components/Faq';
import ContactBand from '../components/ContactBand';

const situations = [
  {
    title: 'New to the NDIS',
    text: 'If you have just received your first plan, we can go through what each budget is for and which of our supports it could pay for.',
  },
  {
    title: 'Switching from another provider',
    text: 'You can change providers. Check your current service agreement for any notice period, then tell us your end date and we will plan the changeover with you.',
  },
  {
    title: 'Your plan or your needs have changed',
    text: 'If your plan has been reassessed, or life looks different now, we can look again at what support makes sense.',
  },
];

const haveReady = [
  'Your NDIS plan, or the parts you are comfortable sharing',
  'Your NDIS number',
  'How your funding is managed: by the NDIA, by a plan manager or by you',
  'The days and times that would suit you',
  'Anything a support worker should know to support you well',
];

const agreementCovers = [
  'The supports you will receive, and when',
  'The price of each support',
  'What you can expect from us, and what we ask of you',
  'How to change the agreement or end it',
  'How to give feedback or make a complaint',
];

function GettingStarted() {
  return (
    <>
      <PageHeader
        title="How it works"
        intro="Starting with a new provider should be simple. Here is what happens, what to have ready and what you will be asked to sign."
      />

      <div className="page-container py-14 lg:py-20">
        <section aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="section-heading">
            Four steps to getting started
          </h2>
          <div className="mt-10">
            <Steps steps={gettingStartedSteps} />
          </div>
        </section>

        <section className="mt-20" aria-labelledby="situations-heading">
          <h2 id="situations-heading" className="section-heading">
            Where are you starting from?
          </h2>
          <ul className="mt-8 grid gap-5 lg:grid-cols-3">
            {situations.map((item) => (
              <li key={item.title} className="rounded-xl border-t-4 border-tone-500 bg-tone-50 p-6">
                <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                <p className="mt-2 text-gray-800">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-20 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <section aria-labelledby="ready-heading">
            <h2 id="ready-heading" className="section-heading">
              What to have ready
            </h2>
            <p className="section-intro">None of this is essential for a first conversation, but it helps.</p>
            <ul className="mt-6 list-disc space-y-2.5 pl-6 text-lg text-gray-800 marker:text-tone-600">
              {haveReady.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="agreement-heading">
            <h2 id="agreement-heading" className="section-heading">
              Your service agreement
            </h2>
            <p className="section-intro">
              Before support starts, we give you a written service agreement. Take your time with it, and ask someone you trust to
              read it with you if you like. It covers:
            </p>
            <ul className="mt-6 list-disc space-y-2.5 pl-6 text-lg text-gray-800 marker:text-tone-600">
              {agreementCovers.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-20 max-w-3xl" aria-labelledby="cost-heading">
          <h2 id="cost-heading" className="section-heading">
            What it costs
          </h2>
          <p className="mt-5 text-lg text-gray-800">
            NDIS supports are priced under the NDIS Pricing Arrangements and Price Limits, which the NDIA publishes. The price of
            each of your supports is written in your service agreement, so you can see it before you agree to anything.
          </p>
          <p className="mt-4 text-gray-700">
            See the{' '}
            <Link to="/guides/ndis-prices-2026-27" className="link">
              2026-27 price limits
            </Link>
            , how to{' '}
            <Link to="/guides/how-to-change-ndis-providers" className="link">
              change NDIS providers
            </Link>
            , or{' '}
            <Link to="/your-rights" className="link">
              your rights as a participant
            </Link>
            .
          </p>
        </section>

        <section className="mt-20 grid gap-x-16 gap-y-8 lg:grid-cols-[0.7fr_1.3fr]" aria-labelledby="gs-questions-heading">
          <div>
            <h2 id="gs-questions-heading" className="section-heading">
              Common questions
            </h2>
            <p className="section-intro">
              Can't see yours?{' '}
              <Link to="/contact#message" className="link">
                Ask us
              </Link>
              .
            </p>
          </div>
          <Faq items={commonQuestions} />
        </section>
      </div>

      <ContactBand />
    </>
  );
}

export default GettingStarted;
