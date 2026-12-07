import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { site } from '../config/site';

function NotFound() {
  return (
    <>
      <PageHeader
        title="We can't find that page"
        intro="The page may have moved, or the address may have a typo. These links cover most of what people look for."
      />
      <div className="page-container py-14">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Home', to: '/' },
            { label: 'Our services', to: '/services' },
            { label: 'How it works', to: '/getting-started' },
            { label: 'Contact us', to: '/contact' },
          ].map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="tile text-xl font-bold text-primary-800 underline decoration-primary-300 decoration-2">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-lg text-gray-700">
          Or call us on{' '}
          <a href={site.phoneHref} className="link">
            {site.phone}
          </a>
          .
        </p>
      </div>
    </>
  );
}

export default NotFound;
