import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Check, MessageSquareText, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import CalendlyButton from '../components/CalendlyButton';
import ServiceIcon from '../components/ServiceIcon';
import EnquiryForm from '../components/EnquiryForm';
import NotFound from './NotFound';
import { servicePath, services } from '../data/services';
import { optional, site } from '../config/site';
import { needTone } from '../config/tones';

function ServicePage() {
  const { slug } = useParams();
  const service = services.find((item) => item.slug === slug);


  if (!service) return <NotFound />;

  const others = services.filter((item) => item.slug !== service.slug);

  return (
    <>
      <PageHeader title={service.title} intro={service.intro} trail={[{ label: 'Services', to: '/services' }]} />

      <div className="page-container grid gap-x-16 gap-y-12 py-14 lg:grid-cols-[1.25fr_0.75fr] lg:py-20">
        <div>
          <section aria-labelledby="includes-heading">
            <h2 id="includes-heading" className="section-heading">
              What this can include
            </h2>
            <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {service.examples.map((example) => (
                <li key={example} className="flex gap-3 text-gray-800">
                  <Check className="mt-1 h-5 w-5 flex-shrink-0 text-tone-600" aria-hidden="true" />
                  {example}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-gray-700">This is not a complete list. If what you need is not here, ask us.</p>
          </section>

          <section className="mt-14" aria-labelledby="know-heading">
            <h2 id="know-heading" className="section-heading">
              Good to know
            </h2>
            <ul className="mt-6 space-y-4">
              {service.goodToKnow.map((point) => (
                <li key={point} className="border-l-4 border-tone-500 pl-5 text-lg text-gray-800">
                  {point}
                </li>
              ))}
            </ul>
          </section>

          {service.slug === 'supported-independent-living' && (
            <section className="mt-14" aria-labelledby="vacancies-heading">
              <h2 id="vacancies-heading" className="section-heading">
                Current vacancies
              </h2>
              {optional.vacancies.length > 0 ? (
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {optional.vacancies.map((home) => (
                    <li key={`${home.suburb}-${home.description}`} className="rounded-xl border border-gray-200 p-5">
                      <h3 className="text-xl font-bold text-gray-900">{home.suburb}</h3>
                      <p className="mt-1 text-gray-700">{home.description}</p>
                      <p className="mt-3 inline-block rounded-full bg-success-100 px-3 py-1 text-sm font-semibold text-success-800">
                        {home.available} available
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 max-w-measure text-lg text-gray-800">
                  Availability changes often, so we do not list it here.{' '}
                  <a href="#message" className="link">
                    Ask us what is available now
                  </a>{' '}
                  and tell us the area you are looking in.
                </p>
              )}
            </section>
          )}

          <section className="mt-14" aria-labelledby="funding-heading">
            <h2 id="funding-heading" className="section-heading">
              How it is paid for
            </h2>
            <p className="mt-5 max-w-measure text-lg text-gray-800">{service.funding}</p>
            <p className="mt-3 max-w-measure text-gray-700">
              Every plan is different. We check your plan with you before anything starts, and the price of each support is written
              in your service agreement.
            </p>
          </section>
        </div>

        <aside className="self-start lg:sticky lg:top-28" aria-label={`Talk to us about ${service.title.toLowerCase()}`}>
          <div className="rounded-xl border-t-[6px] border-tone-500 bg-primary-900 p-7 text-white">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-accent-400">
              <ServiceIcon icon={service.icon} className="h-7 w-7" />
            </span>
            <h2 className="mt-5 text-2xl font-bold">Talk to us about this support</h2>
            <p className="mt-2 text-primary-100">A first conversation is free, with no obligation.</p>
            <div className="mt-6 flex flex-col gap-3">
              <CalendlyButton className="btn-accent">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
                Book a consultation
              </CalendlyButton>
              <a href={site.phoneHref} className="btn-on-dark">
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call {site.phone}
              </a>
              <a href="#message" className="btn-on-dark">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                Send a message
              </a>
            </div>
          </div>
          <p className="mt-5 text-sm text-gray-600">
            On the NDIS provider register this support is listed as: {service.registrationGroups.join(', ')}.{' '}
            <a href={site.ndisRegisterUrl} target="_blank" rel="noopener noreferrer" className="link">
              Check our registration
            </a>
          </p>
        </aside>
      </div>

      <section id="message" tabIndex={-1} className="bg-tone-50 py-14 lg:py-20" aria-labelledby="message-heading">
        <div className="page-container">
          <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow-lg sm:p-10">
            <h2 id="message-heading" className="section-heading">
              Ask about {service.title.toLowerCase()}
            </h2>
            <p className="mb-8 mt-3 text-lg text-gray-700">Leave your details and we will get back to you.</p>
            <EnquiryForm key={service.slug} defaultService={service.title} />
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20" aria-labelledby="others-heading">
        <div className="page-container">
          <h2 id="others-heading" className="section-heading">
            Other supports we provide
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((item) => (
              <li key={item.slug} data-tone={needTone[item.need]}>
                <Link to={servicePath(item.slug)} className="flex min-h-[4rem] items-center gap-3 rounded-lg border border-gray-200 p-4 font-semibold text-gray-900 transition-colors duration-150 hover:border-tone-600 hover:bg-tone-50">
                  <span className="icon-chip h-10 w-10">
                    <ServiceIcon icon={item.icon} className="h-5 w-5" />
                  </span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export default ServicePage;
