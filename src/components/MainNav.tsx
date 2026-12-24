import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import LogoMark from './LogoMark';
import CalendlyButton from './CalendlyButton';
import ServiceIcon from './ServiceIcon';
import AccessibilityMenu from './AccessibilityMenu';
import { servicePath, services } from '../data/services';
import { site } from '../config/site';
import { needTone } from '../config/tones';

const plainLinks = [
  { label: 'How it works', path: '/getting-started' },
  { label: 'Guides', path: '/guides' },
  { label: 'Referrals', path: '/referrals' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

function MainNav() {
  const [servicesOpen, setServicesOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { pathname } = useLocation();
  const menuRef = React.useRef<HTMLDivElement>(null);
  const inServices = pathname.startsWith('/services');

  // Close everything when the page changes.
  React.useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close the services menu when the reader clicks or tabs away from it.
  React.useEffect(() => {
    if (!servicesOpen) return;
    const close = (e: MouseEvent | FocusEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setServicesOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('focusin', close);
    };
  }, [servicesOpen]);

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    document.body.classList.toggle('menu-open', mobileOpen);
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
    };
  }, [mobileOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link whitespace-nowrap ${isActive ? 'bg-primary-50 text-primary-900' : ''}`;

  return (
    <>
      {/* Utility bar: registration status and the fastest routes to help. */}
      <nav aria-label="Quick links" className="bg-primary-900 text-sm text-primary-100">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 sm:justify-between">
          <p className="hidden sm:block">
            Registered NDIS provider <span className="hidden text-primary-300 lg:inline">No. {site.ndisRegistrationNumber}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <AccessibilityMenu />
            <Link to="/emergency" className="whitespace-nowrap font-semibold text-white underline decoration-accent-400 decoration-2 hover:text-accent-200">
              In an emergency
            </Link>
            <a href={site.phoneHref} className="hidden items-center gap-1.5 whitespace-nowrap hover:text-white sm:flex">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {site.phone}
            </a>
            <Link to="/portal" className="hidden whitespace-nowrap hover:text-white md:inline">
              Participant portal
            </Link>
          </div>
        </div>
      </nav>

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="header-row page-container flex items-center justify-between gap-4 py-3">
          <Link to="/" className="flex min-w-0 items-center gap-3 rounded-lg" aria-label="Eclipsecare home">
            <LogoMark className="brand-mark h-11 w-11 shrink-0" />
            <span className="brand-word text-[1.35rem] font-bold leading-none tracking-tight text-primary-900">Eclipsecare</span>
          </Link>

          <nav aria-label="Main" className="desktop-nav hidden items-center gap-1 lg:flex">
            <div ref={menuRef} className="relative" onKeyDown={(e) => e.key === 'Escape' && setServicesOpen(false)}>
              <button
                type="button"
                className={`nav-link flex items-center gap-1 whitespace-nowrap ${servicesOpen || inServices ? 'bg-primary-50 text-primary-900' : ''}`}
                aria-expanded={servicesOpen}
                aria-controls="services-menu"
                onClick={() => setServicesOpen(!servicesOpen)}
              >
                Services
                <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${servicesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {servicesOpen && (
                <div id="services-menu" className="page-enter absolute left-0 top-full z-50 mt-2 w-[40rem] rounded-xl bg-white p-3 shadow-2xl">
                  <ul className="grid grid-cols-2 gap-1">
                    {services.map((service) => (
                      <li key={service.slug} data-tone={needTone[service.need]}>
                        <NavLink
                          to={servicePath(service.slug)}
                          className={({ isActive }) => `flex gap-3 rounded-lg p-3 hover:bg-tone-50 ${isActive ? 'bg-tone-50' : ''}`}
                        >
                          <span className="icon-chip mt-0.5 h-9 w-9">
                            <ServiceIcon icon={service.icon} className="h-5 w-5" />
                          </span>
                          <span>
                            <span className="block font-semibold text-gray-900">{service.title}</span>
                            <span className="block text-sm text-gray-600">{service.short}</span>
                          </span>
                        </NavLink>
                      </li>
                    ))}
                    <li className="flex items-center">
                      <Link to="/services" className="link ml-3">
                        See all services
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </div>
            {plainLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="desktop-nav hidden items-center gap-3 lg:flex">
            <a href={site.phoneHref} className="header-phone hidden items-center gap-2 whitespace-nowrap font-semibold text-primary-800 hover:text-primary-900 xl:flex">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {site.phone}
            </a>
            <CalendlyButton className="btn-primary whitespace-nowrap px-5">
              {/* The shorter label leaves room for the menu on small laptops and tablets. */}
              <span>
                Book<span className="sr-only xl:not-sr-only"> a consultation</span>
              </span>
            </CalendlyButton>
          </div>

          <button
            type="button"
            className="menu-toggle flex min-h-[3rem] shrink-0 items-center gap-2 rounded-lg border border-gray-300 px-4 font-semibold text-gray-900 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="mobile-menu"
            aria-label="Main"
            className="page-enter absolute inset-x-0 top-full max-h-[calc(100dvh-7.5rem)] overflow-y-auto border-t border-gray-200 bg-white pb-8 shadow-2xl lg:hidden"
          >
            <div className="page-container">
              <p className="pb-1 pt-5 text-sm font-semibold text-gray-600">Services</p>
              <ul className="grid gap-1 sm:grid-cols-2">
                {services.map((service) => (
                  <li key={service.slug} data-tone={needTone[service.need]}>
                    <NavLink
                      to={servicePath(service.slug)}
                      className={({ isActive }) =>
                        `flex min-h-[3rem] items-center gap-3 rounded-lg px-2 py-2 font-semibold text-gray-900 ${isActive ? 'bg-tone-50' : ''}`
                      }
                    >
                      <span className="icon-chip h-9 w-9">
                        <ServiceIcon icon={service.icon} className="h-5 w-5" />
                      </span>
                      {service.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
                {[{ label: 'All services', path: '/services' }, ...plainLinks, { label: 'Participant portal', path: '/portal' }].map((link) => (
                  <li key={link.path}>
                    <NavLink to={link.path} end className="flex min-h-[3.25rem] items-center text-lg font-semibold text-gray-900">
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <CalendlyButton className="btn-primary w-full">Book a consultation</CalendlyButton>
                <a href={site.phoneHref} className="btn-secondary w-full">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call {site.phone}
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

export default MainNav;
