import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ServiceIcon from '../components/ServiceIcon';
import ContactBand from '../components/ContactBand';
import { servicePath, services } from '../data/services';
import { site } from '../config/site';
import { needTone } from '../config/tones';

function Services() {
  return (
    <>
      <PageHeader
        title="Our NDIS services"
        intro="These are the supports Eclipsecare is registered to provide. Choose one to see what it includes and how it is paid for."
      />

      <div className="page-container py-14 lg:py-20">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <li key={service.slug} data-tone={needTone[service.need]}>
              <Link
                to={servicePath(service.slug)}
                className="lift group flex h-full flex-col rounded-xl border border-t-4 border-gray-200 border-t-tone-500 bg-white p-6 transition-colors duration-150 hover:border-tone-600 hover:bg-tone-50"
              >
                <span className="icon-chip h-14 w-14">
                  <ServiceIcon icon={service.icon} className="h-7 w-7" />
                </span>
                <h2 className="mt-5 text-2xl font-bold text-gray-900">{service.title}</h2>
                <p className="mt-2 flex-1 text-gray-700">{service.short}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-tone-700">
                  See what is included
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              to="/contact#message"
              className="lift group flex h-full flex-col rounded-xl bg-primary-900 p-6 transition-colors duration-150 hover:bg-primary-800"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-accent-400">
                <MessageSquareText className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-bold text-white">Not sure which fits?</h2>
              <p className="mt-2 flex-1 text-primary-100">
                Tell us what you want help with, in your own words. We will tell you which supports match.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-accent-200">
                Ask us
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </li>
        </ul>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <section className="panel" aria-labelledby="not-heading">
            <h2 id="not-heading" className="text-2xl font-bold text-gray-900">
              What we do not provide
            </h2>
            <p className="mt-3 text-gray-800">
              We do not provide supported independent living (SIL), therapy, plan management, specialist support coordination, equipment or home modifications. Your
              support coordinator or local area coordinator can help you find a provider for those.
            </p>
          </section>
          <section className="panel" aria-labelledby="check-heading">
            <h2 id="check-heading" className="text-2xl font-bold text-gray-900">
              Check our registration
            </h2>
            <p className="mt-3 text-gray-800">
              The NDIS Commission's public register lists every support a provider is registered for.{' '}
              <a href={site.ndisRegisterUrl} target="_blank" rel="noopener noreferrer" className="link">
                See the entry for Eclipsecare
              </a>
              .
            </p>
          </section>
        </div>
      </div>

      <ContactBand />
    </>
  );
}

export default Services;
