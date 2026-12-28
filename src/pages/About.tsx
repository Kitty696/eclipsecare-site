import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ServiceIcon from '../components/ServiceIcon';
import ContactBand from '../components/ContactBand';
import { servicePath, services } from '../data/services';
import { site } from '../config/site';
import { needTone } from '../config/tones';

const values = [
  { title: 'Respect', text: 'Your dignity, your rights and your choices come first.' },
  { title: 'Choice and control', text: 'You decide what support looks like, who provides it and when.' },
  { title: 'Honesty', text: 'We are clear about what we can do, what it costs and how your funding is used.' },
  { title: 'Inclusion', text: 'We support you to take part in your community in the ways that matter to you.' },
];

function About() {
  return (
    <>
      <PageHeader
        title="About Eclipsecare"
        intro="Eclipsecare is a registered NDIS provider based in Pyrmont, Sydney. We support people with disability in Sydney, Melbourne and Queensland to live the way they choose, at home and in the community."
      />

      <div className="page-container py-14 lg:py-20">
        <section className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_0.9fr]" aria-labelledby="who-heading">
          <div className="max-w-measure space-y-5 text-lg leading-relaxed text-gray-800">
            <h2 id="who-heading" className="section-heading">
              What we are here to do
            </h2>
            <p>
              Our purpose is simple: to support people with disability to live with dignity, independence and real choice, and to
              take part in community life on their own terms.
            </p>
            <p>
              In practice that means listening before planning, being honest about what we can and cannot do, and shaping support
              around your goals, your routines and the way you like things done.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -left-4 -top-4 h-full w-full rounded-xl bg-tone-200" aria-hidden="true" />
            <picture>
              <source srcSet="/images/about-support.avif" type="image/avif" />
              <source srcSet="/images/about-support.webp" type="image/webp" />
              <img
                src="/images/about-support.jpg"
                alt="A support worker helps a man with arm exercises in his living room."
                width={710}
                height={533}
                loading="lazy"
                decoding="async"
                className="relative aspect-[4/3] w-full rounded-xl object-cover"
              />
            </picture>
          </div>
        </section>

        <section className="mt-20" aria-labelledby="values-heading">
          <h2 id="values-heading" className="section-heading">
            What we value
          </h2>
          <dl className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="rounded-xl border-t-4 border-tone-500 bg-tone-50 p-6">
                <dt className="text-xl font-bold text-gray-900">{value.title}</dt>
                <dd className="mt-2 text-gray-800">{value.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-20" aria-labelledby="supports-heading">
          <h2 id="supports-heading" className="section-heading">
            What we provide
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service) => (
              <li key={service.slug} data-tone={needTone[service.need]}>
                <Link to={servicePath(service.slug)} className="lift flex min-h-[4rem] items-center gap-3 rounded-lg border border-gray-200 p-4 font-semibold text-gray-900 transition-colors duration-150 hover:border-tone-600 hover:bg-tone-50">
                  <span className="icon-chip h-10 w-10">
                    <ServiceIcon icon={service.icon} className="h-5 w-5" />
                  </span>
                  {service.title}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/services" className="lift flex min-h-[4rem] items-center justify-between gap-3 rounded-lg bg-tone-50 p-4 font-semibold text-tone-700 transition-colors duration-150 hover:bg-tone-100">
                Compare all services
                <ArrowRight className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </section>

        <section className="mt-20" aria-labelledby="registration-heading">
          <h2 id="registration-heading" className="section-heading">
            Registration details
          </h2>
          <dl className="fact-list mt-6 max-w-3xl">
            <div>
              <dt>Registered name</dt>
              <dd>{site.legalName}</dd>
            </div>
            <div>
              <dt>NDIS registration number</dt>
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
            <div>
              <dt>Regulator</dt>
              <dd>
                NDIS Quality and Safeguards Commission.{' '}
                <a href={site.ndisRegisterUrl} target="_blank" rel="noopener noreferrer" className="link">
                  View our entry on the provider register
                </a>
              </dd>
            </div>
          </dl>
          <p className="mt-6">
            <Link to="/quality-and-safeguards" className="link">
              How we keep supports safe
            </Link>
          </p>
        </section>
      </div>

      <ContactBand heading="Find out if we are the right fit" text="A first conversation is free. Ask us anything about how we work before you decide." />
    </>
  );
}

export default About;
