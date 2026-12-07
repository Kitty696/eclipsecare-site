import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ContactBand from '../components/ContactBand';
import { helplines, site } from '../config/site';

const code = [
  'Respect your right to make your own decisions and express yourself',
  'Respect your privacy',
  'Provide supports safely and competently, with care and skill',
  'Act with integrity, honesty and transparency',
  'Raise and act on concerns about the quality and safety of supports',
  'Take all reasonable steps to prevent and respond to violence, exploitation, neglect and abuse',
  'Take all reasonable steps to prevent and respond to sexual misconduct',
  'Not charge NDIS participants more for goods than other customers without a reasonable justification',
];

const sections = [
  { id: 'registration', label: 'Registration and audits' },
  { id: 'code-of-conduct', label: 'The NDIS Code of Conduct' },
  { id: 'worker-screening', label: 'Worker screening' },
  { id: 'incidents', label: 'When something goes wrong' },
  { id: 'privacy', label: 'Your information' },
  { id: 'choice', label: 'Your choice of providers' },
  { id: 'concerns', label: 'Raising a concern about any provider' },
];

function QualityAndSafeguards() {
  return (
    <>
      <PageHeader
        title="Quality and safeguards"
        intro="Registered NDIS providers work under rules set by the NDIS Quality and Safeguards Commission. This page explains what those rules mean for you."
      />

      <div className="page-container grid gap-x-16 gap-y-10 py-14 lg:grid-cols-[16rem_1fr] lg:py-20">
        <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
          <h2 className="text-sm font-semibold text-gray-600">On this page</h2>
          <ul className="mt-3 space-y-1 border-l-2 border-primary-200">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="-ml-0.5 block border-l-2 border-transparent py-1.5 pl-4 text-gray-800 hover:border-primary-700 hover:text-primary-900">
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="prose-page">
          <section id="registration" tabIndex={-1}>
            <h2 className="!mt-0">Registration and audits</h2>
            <p>
              {site.legalName} is a registered NDIS provider (registration number {site.ndisRegistrationNumber}). Registered
              providers are assessed by independent auditors against the NDIS Practice Standards, which cover participants' rights,
              how the organisation is run, how supports are delivered and the places supports are delivered in.
            </p>
            <p>
              <a href={site.ndisRegisterUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5">
                See our entry on the NDIS provider register
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </p>
          </section>

          <section id="code-of-conduct" tabIndex={-1}>
            <h2>The NDIS Code of Conduct</h2>
            <p>
              Everyone who delivers NDIS supports must follow the NDIS Code of Conduct, whether or not their provider is registered.
              In plain language, it requires providers and workers to:
            </p>
            <ol>
              {code.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <p>
              The full Code and guidance are on the{' '}
              <a href={helplines.ndisCommission.url} target="_blank" rel="noopener noreferrer">
                NDIS Commission website
              </a>
              .
            </p>
          </section>

          <section id="worker-screening" tabIndex={-1}>
            <h2>Worker screening</h2>
            <p>
              Workers who deliver supports directly to participants for a registered provider must hold an NDIS Worker Screening
              clearance. The check is run by state and territory governments and looks at a person's criminal history and other
              relevant records.
            </p>
            <p>You are welcome to ask us about the checks and training of anyone we send to support you.</p>
          </section>

          <section id="incidents" tabIndex={-1}>
            <h2>When something goes wrong</h2>
            <p>
              If an incident happens during your support, our first job is to make sure you are safe. We then record what happened,
              tell you what we are doing about it and look at how to stop it happening again.
            </p>
            <p>
              Registered providers must report certain serious incidents to the NDIS Commission. These include a death, a serious
              injury, abuse or neglect, unlawful physical or sexual contact, sexual misconduct, and the unauthorised use of a
              restrictive practice.
            </p>
            <p>
              For what to do in an urgent situation, see <Link to="/emergency">In an emergency</Link>.
            </p>
          </section>

          <section id="privacy" tabIndex={-1}>
            <h2>Your information</h2>
            <p>
              We collect only the information we need to support you, and we ask before sharing it with anyone else unless the law
              requires us to. You can ask to see or correct what we hold about you. Read our{' '}
              <Link to="/privacy-policy">privacy policy</Link>.
            </p>
          </section>

          <section id="choice" tabIndex={-1}>
            <h2>Your choice of providers</h2>
            <p>
              You choose who provides your supports. If Eclipsecare coordinates your supports, you remain free to use any provider
              for them, and we will tell you about any interest we have in a recommendation we make.
            </p>
          </section>

          <section id="concerns" tabIndex={-1}>
            <h2>Raising a concern about any provider</h2>
            <p>
              Anyone can raise a concern about an NDIS provider or worker with the NDIS Commission on{' '}
              <a href={helplines.ndisCommission.href}>{helplines.ndisCommission.phone}</a> ({helplines.ndisCommission.hours}), or{' '}
              <a href={helplines.ndisCommission.complaintsUrl} target="_blank" rel="noopener noreferrer">
                online
              </a>
              .
            </p>
            <p>
              To report abuse or neglect of a person with disability, call the {helplines.abuseHotline.name} on{' '}
              <a href={helplines.abuseHotline.href}>{helplines.abuseHotline.phone}</a>. If someone is in danger now, call{' '}
              <a href="tel:000">000</a>.
            </p>
            <p>
              To raise something with us, see <Link to="/feedback-and-complaints">Feedback and complaints</Link>.
            </p>
          </section>
        </div>
      </div>

      <ContactBand heading="Ask us about any of this" text="We are happy to explain how these safeguards work in practice before you decide anything." />
    </>
  );
}

export default QualityAndSafeguards;
