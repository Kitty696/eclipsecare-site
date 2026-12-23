import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LogoMark from './LogoMark';
import { servicePath, services } from '../data/services';
import { helplines, site } from '../config/site';

const columns = [
  {
    heading: 'Working with us',
    links: [
      { label: 'How it works', to: '/getting-started' },
      { label: 'NDIS guides', to: '/guides' },
      { label: 'Make a referral', to: '/referrals' },
      { label: 'About Eclipsecare', to: '/about' },
      { label: 'Contact us', to: '/contact' },
      { label: 'Participant portal', to: '/portal' },
    ],
  },
  {
    heading: 'Your rights and safety',
    links: [
      { label: 'Your rights', to: '/your-rights' },
      { label: 'Leave feedback', to: '/feedback-and-complaints#feedback-form' },
      { label: 'Complaints', to: '/feedback-and-complaints' },
      { label: 'Quality and safeguards', to: '/quality-and-safeguards' },
      { label: 'In an emergency', to: '/emergency' },
      { label: 'Easy Read', to: '/easy-read' },
      { label: 'Accessibility', to: '/accessibility' },
    ],
  },
];

function Footer() {
  // Starts from a fixed year so the pre-built page and the browser agree, then
  // the browser fills in the real one. A page built last year never shows a stale date.
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <footer className="no-print bg-primary-950 text-primary-100">
      <div className="page-container">
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3 rounded-lg" aria-label="Eclipsecare home">
              <LogoMark className="h-11 w-11 rounded-[0.6rem] ring-1 ring-primary-600" />
              <span className="text-xl font-bold tracking-tight text-white">Eclipsecare</span>
            </Link>
            <p className="mt-5 max-w-sm">
              Registered NDIS provider supporting people with disability at home and in the community.
            </p>
            <address className="mt-6 space-y-1.5 not-italic">
              <p>
                <a href={site.phoneHref} className="text-lg font-semibold text-white underline decoration-primary-500 decoration-2 hover:decoration-white">
                  {site.phone}
                </a>
              </p>
              <p>
                <a href={site.emailHref} className="font-semibold text-white underline decoration-primary-500 decoration-2 hover:decoration-white">
                  {site.email}
                </a>
              </p>
              <p>
                {site.address.street}, {site.address.suburb} {site.address.state} {site.address.postcode}
              </p>
            </address>
          </div>

          <nav aria-label="Services">
            <h2 className="text-base font-bold text-white">Services</h2>
            <ul className="mt-4 space-y-2.5">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link to={servicePath(service.slug)} className="hover:text-white hover:underline">
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="text-base font-bold text-white">{column.heading}</h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="hover:text-white hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-t border-primary-800 py-7">
          <p className="max-w-measure text-sm leading-relaxed text-primary-200">
            Eclipsecare acknowledges the Traditional Custodians of the lands on which we live and work, and pays respect to Elders past
            and present. Our office is on the land of the Gadigal people of the Eora Nation.
          </p>
          <p className="mt-3 max-w-measure text-sm leading-relaxed text-primary-200">
            We welcome people of every culture, language, faith, gender, sexuality and ability.
          </p>
        </div>

        <div className="flex flex-col gap-4 border-t border-primary-800 py-7 text-sm text-primary-200 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <p>
              &copy; {year} {site.legalName}
            </p>
            <p>
              ABN {site.abn}. NDIS registration {site.ndisRegistrationNumber}.{' '}
              <a href={site.ndisRegisterUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                Check our registration
              </a>
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/privacy-policy" className="underline hover:text-white">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/terms-of-use" className="underline hover:text-white">
                Website terms
              </Link>
            </li>
            <li>
              <a href={helplines.ndisCommission.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                NDIS Commission
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
