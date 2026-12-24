import { Link } from 'react-router-dom';
import { CalendarDays, ExternalLink, Phone, ShieldCheck } from 'lucide-react';
import CalendlyButton from '../components/CalendlyButton';
import ServiceFinder from '../components/ServiceFinder';
import Steps, { gettingStartedSteps } from '../components/Steps';
import Faq, { commonQuestions } from '../components/Faq';
import ContactBand from '../components/ContactBand';
import GuideCards from '../components/GuideCards';
import { guides } from '../data/guides';
import { optional, site } from '../config/site';

const safeguards = [
  {
    title: 'Registered and audited',
    text: 'Eclipsecare is registered with the NDIS Quality and Safeguards Commission. Registered providers are audited against the NDIS Practice Standards.',
  },
  {
    title: 'Screened workers',
    text: 'Support workers must hold an NDIS Worker Screening clearance before they work with you.',
  },
  {
    title: 'Your right to complain',
    text: 'You can raise a concern with us or go straight to the NDIS Commission. Speaking up does not affect your supports.',
  },
];

function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-primary-900 text-white">
        <div className="page-container grid items-center gap-10 py-10 sm:gap-12 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-2xl bg-white/10 px-4 py-1.5 leading-snug sm:rounded-full font-semibold text-primary-100">
              <ShieldCheck className="h-5 w-5 flex-shrink-0 text-accent-400" aria-hidden="true" />
              Registered NDIS provider for {site.serviceArea}
            </p>
            <h1 className="mt-5 text-[2.4rem] font-bold leading-[1.08] sm:mt-6 sm:text-6xl lg:text-[4.1rem]">
              Disability support that fits around your life
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-primary-100 sm:mt-6 sm:text-xl">
              Help at home, support to get out into the community and practice to build everyday skills. You decide what good
              support looks like.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
              <CalendlyButton className="btn-accent px-7 text-lg">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
                Book a free consultation
              </CalendlyButton>
              <a href={site.phoneHref} className="btn-on-dark px-7 text-lg">
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call {site.phone}
              </a>
            </div>
            <p className="mt-5 text-primary-200">
              A 30-minute conversation at no cost.{' '}
              <Link to="/referrals" className="font-semibold text-white underline decoration-accent-400 decoration-2 hover:text-accent-200">
                Referring someone? Start here
              </Link>
            </p>
          </div>

          {/* The eclipse: a photograph partly ringed by a crescent, echoing the logo. */}
          <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-[26rem] lg:max-w-none" aria-hidden="true">
            <div className="absolute inset-[6%] -translate-x-[7%] -translate-y-[5%] rounded-full bg-primary-200 eclipse-disc" />
            <div className="absolute inset-[2%] translate-x-[4%] translate-y-[3%] rounded-full border-2 border-accent-400 eclipse-ring" />
            <picture>
              <source srcSet="/images/home-support.avif" type="image/avif" />
              <source srcSet="/images/home-support.webp" type="image/webp" />
              <img
                src="/images/home-support.jpg"
                alt=""
                width={533}
                height={533}
                decoding="async"
                // The main picture on the page: ask the browser to fetch it first.
                {...{ fetchpriority: 'high' }}
                className="absolute inset-[6%] h-[88%] w-[88%] rounded-full object-cover"
              />
            </picture>
          </div>
        </div>
      </section>

      {/* Service finder */}
      <section className="bg-primary-50 py-16 lg:py-24" aria-labelledby="finder-heading">
        <div className="page-container">
          <h2 id="finder-heading" className="section-heading">
            What do you need help with?
          </h2>
          <p className="section-intro">Choose the one that sounds most like you. You can always ask us about the others.</p>
          <div className="mt-8">
            <ServiceFinder />
          </div>
          <p className="mt-8">
            <Link to="/services" className="link">
              See all our services on one page
            </Link>
          </p>
        </div>
      </section>

      {/* How it works */}
      <section data-tone="blue" className="py-16 lg:py-24" aria-labelledby="start-heading">
        <div className="page-container">
          <h2 id="start-heading" className="section-heading">
            How getting started works
          </h2>
          <p className="section-intro">Whether you are new to the NDIS or moving from another provider, it takes four steps.</p>
          <div className="mt-12">
            <Steps steps={gettingStartedSteps} />
          </div>
          <p className="mt-12">
            <Link to="/getting-started" className="link">
              Read more about getting started or switching to Eclipsecare
            </Link>
          </p>
        </div>
      </section>

      {/* Two ways in */}
      <section className="pb-16 lg:pb-24" aria-label="Who we work with">
        <div className="page-container grid gap-6 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-xl bg-primary-800 p-8 text-white sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full border-2 border-accent-400/50" aria-hidden="true" />
            <h2 className="text-2xl font-bold md:text-3xl">For participants and families</h2>
            <p className="mt-3 max-w-md text-primary-100">
              Ask us anything about your plan and what support could look like. There is no obligation to go ahead.
            </p>
            <div className="relative mt-7 flex flex-col gap-3 sm:flex-row">
              <CalendlyButton className="btn-accent">Book a free consultation</CalendlyButton>
              <Link to="/contact#message" className="btn-on-dark">
                Send a message
              </Link>
            </div>
          </div>
          <div data-tone="blue" className="relative overflow-hidden rounded-xl bg-tone-100 p-8 sm:p-10">
            <div className="decor pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-tone-200" aria-hidden="true" />
            <h2 className="relative text-2xl font-bold text-gray-900 md:text-3xl">For support coordinators and referrers</h2>
            <p className="relative mt-3 max-w-md text-gray-800">
              Send us a referral in a couple of minutes. We will call you back to talk about fit and availability.
            </p>
            <div className="relative mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/referrals" className="btn-primary">
                Make a referral
              </Link>
              <a href={site.phoneHref} className="btn-secondary">
                Call {site.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Safeguards and registration */}
      <section data-tone="plum" className="bg-tone-50 py-16 lg:py-24" aria-labelledby="safeguards-heading">
        <div className="page-container grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <h2 id="safeguards-heading" className="section-heading">
              Safeguards you can check
            </h2>
            <p className="section-intro">These protections apply when you choose a registered provider.</p>
            <ul className="mt-8 space-y-7">
              {safeguards.map((item) => (
                <li key={item.title} className="flex gap-4">
                  <span className="icon-chip h-11 w-11">
                    <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                    <p className="mt-1 text-gray-700">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-8">
              <Link to="/quality-and-safeguards" className="link">
                More about quality and safeguards
              </Link>
            </p>
          </div>

          <div className="self-start rounded-lg border-t-4 border-tone-500 bg-white p-6 shadow-lg sm:p-8">
            <h3 className="text-xl font-bold text-gray-900">Registration details</h3>
            <dl className="fact-list mt-4 border-gray-300">
              <div>
                <dt>Registered name</dt>
                <dd>{site.legalName}</dd>
              </div>
              <div>
                <dt>NDIS registration</dt>
                <dd>{site.ndisRegistrationNumber}</dd>
              </div>
              <div>
                <dt>ABN</dt>
                <dd>{site.abn}</dd>
              </div>
              <div>
                <dt>Head office</dt>
                <dd>
                  {site.address.street}, {site.address.suburb} {site.address.state} {site.address.postcode}
                </dd>
              </div>
            </dl>
            <p className="mt-5">
              <a href={site.ndisRegisterUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1.5">
                Check our entry on the NDIS provider register
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* What people say: appears only once real, consented quotes are added in src/config/site.ts */}
      {optional.testimonials.length > 0 && (
        <section className="border-t border-gray-200 py-16 lg:py-24" aria-labelledby="stories-heading">
          <div className="page-container">
            <h2 id="stories-heading" className="section-heading">
              What people say
            </h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {optional.testimonials.map((item) => (
                <li key={item.quote}>
                  <figure className="flex h-full flex-col rounded-xl bg-primary-50 p-7">
                    <blockquote className="flex-1 text-xl leading-relaxed text-gray-900">&ldquo;{item.quote}&rdquo;</blockquote>
                    <figcaption className="mt-5 font-semibold text-gray-900">
                      {item.name}
                      <span className="block font-normal text-gray-600">{item.role}</span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            {optional.googleReviewsUrl && (
              <p className="mt-8">
                <a href={optional.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="link">
                  Read our reviews on Google
                </a>
              </p>
            )}
          </div>
        </section>
      )}

      {/* Guides */}
      <section data-tone="blue" className="py-16 lg:py-24" aria-labelledby="guides-heading">
        <div className="page-container">
          <h2 id="guides-heading" className="section-heading">
            NDIS guides in plain language
          </h2>
          <p className="section-intro">What is changing, what things cost and how to choose who supports you.</p>
          <div className="mt-10">
            <GuideCards items={guides.slice(0, 3)} />
          </div>
          <p className="mt-8">
            <Link to="/guides" className="link">
              See all the guides
            </Link>
          </p>
        </div>
      </section>

      {/* Questions */}
      <section className="bg-gray-50 py-16 lg:py-24" aria-labelledby="questions-heading">
        <div className="page-container grid gap-x-16 gap-y-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 id="questions-heading" className="section-heading">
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
        </div>
      </section>

      <ContactBand />
    </>
  );
}

export default HomePage;
