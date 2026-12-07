import { Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { helplines, site } from '../config/site';

const otherHelp = [
  { name: 'Lifeline', detail: 'Crisis support, any time', phone: helplines.lifeline.phone, href: helplines.lifeline.href },
  { name: 'Poisons Information Centre', detail: 'Any time', phone: '13 11 26', href: 'tel:131126' },
  { name: 'healthdirect', detail: 'Health advice from a nurse, any time', phone: '1800 022 222', href: 'tel:1800022222' },
  { name: '1800RESPECT', detail: 'Family, domestic and sexual violence support, any time', phone: '1800 737 732', href: 'tel:1800737732' },
  {
    name: helplines.abuseHotline.name,
    detail: helplines.abuseHotline.hours,
    phone: helplines.abuseHotline.phone,
    href: helplines.abuseHotline.href,
  },
  {
    name: helplines.ndisCommission.name,
    detail: helplines.ndisCommission.hours,
    phone: helplines.ndisCommission.phone,
    href: helplines.ndisCommission.href,
  },
];

function Emergency() {
  return (
    <>
      <PageHeader title="In an emergency" intro="If someone's life or safety is at risk, call 000 before you call anyone else." />

      <div className="page-container py-14 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl bg-error-700 p-8 text-white sm:p-10" aria-labelledby="triple-zero-heading">
            <h2 id="triple-zero-heading" className="text-2xl font-bold">
              Life or safety at risk
            </h2>
            <p className="mt-2 text-error-50">Police, fire or ambulance.</p>
            <a href="tel:000" className="btn mt-6 bg-white px-8 text-2xl font-bold text-error-800 hover:bg-error-50">
              <Phone className="h-6 w-6" aria-hidden="true" />
              Call 000
            </a>
            <p className="mt-5 text-error-50">Tell the operator where you are and what has happened.</p>
          </section>

          <section className="rounded-xl bg-primary-900 p-8 text-white sm:p-10" aria-labelledby="urgent-heading">
            <h2 id="urgent-heading" className="text-2xl font-bold">
              Urgent problem with your Eclipsecare support
            </h2>
            <p className="mt-2 text-primary-100">For example, your support worker has not arrived or you need to change a support at short notice.</p>
            <a href={site.phoneHref} className="btn-accent mt-6 px-8 text-2xl font-bold">
              <Phone className="h-6 w-6" aria-hidden="true" />
              Call {site.phone}
            </a>
            <p className="mt-5 text-primary-100">If we do not answer, leave a message with your name and number.</p>
          </section>
        </div>

        <section className="mt-16 max-w-3xl" aria-labelledby="other-heading">
          <h2 id="other-heading" className="section-heading">
            Other help lines
          </h2>
          <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
            {otherHelp.map((line) => (
              <li key={line.name} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div>
                  <p className="font-semibold text-gray-900">{line.name}</p>
                  <p className="text-gray-600">{line.detail}</p>
                </div>
                <a href={line.href} className="link whitespace-nowrap text-xl">
                  {line.phone}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 max-w-3xl" aria-labelledby="during-heading">
          <h2 id="during-heading" className="section-heading">
            If something happens during a support
          </h2>
          <ol className="mt-6 list-decimal space-y-3 pl-6 text-lg text-gray-800 marker:font-bold marker:text-primary-700">
            <li>Your support worker's first job is to make sure you are safe, and to call 000 if it is needed.</li>
            <li>We record what happened and talk with you about what happens next.</li>
            <li>Serious incidents are reported to the NDIS Commission, as the law requires.</li>
          </ol>
          <p className="mt-6 text-gray-700">
            It helps to tell us in advance who to contact for you in an emergency, and anything a paramedic would need to know.
          </p>
        </section>
      </div>
    </>
  );
}

export default Emergency;
