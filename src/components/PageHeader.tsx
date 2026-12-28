import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Crumb {
  label: string;
  to: string;
}

interface PageHeaderProps {
  title: string;
  intro?: string;
  /** Pages between Home and this one, for the breadcrumb trail. */
  trail?: Crumb[];
  children?: React.ReactNode;
}

/**
 * The standard opening for every inner page: a tinted band with the
 * breadcrumb trail, page title and a short plain-language introduction.
 */
export default function PageHeader({ title, intro, trail = [], children }: PageHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b-4 border-tone-500 bg-tone-50">
      {/* The eclipse from the logo, in the page's colour: a disc passing in front of a warm sun. */}
      <div className="decor pointer-events-none absolute -right-10 -top-24 hidden h-80 w-80 sm:block" aria-hidden="true">
        <div className="absolute right-24 top-16 h-56 w-56 rounded-full bg-accent-300" />
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-tone-200 eclipse-pass" />
        <div className="absolute -right-10 -top-6 h-72 w-72 rounded-full bg-tone-50 eclipse-pass" />
      </div>
      <div className="page-container relative py-12 lg:py-16">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-gray-600">
            <li>
              <Link to="/" className="rounded underline decoration-gray-400 hover:text-primary-800 hover:decoration-primary-700">
                Home
              </Link>
            </li>
            {trail.map((crumb) => (
              <li key={crumb.to} className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
                <Link to={crumb.to} className="rounded underline decoration-gray-400 hover:text-primary-800 hover:decoration-primary-700">
                  {crumb.label}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-1.5" aria-current="page">
              <ChevronRight className="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
              <span className="font-semibold text-gray-800">{title}</span>
            </li>
          </ol>
        </nav>
        <h1 className="max-w-4xl text-4xl font-bold text-gray-900 md:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-measure text-lg leading-relaxed text-gray-700 md:text-xl">{intro}</p>}
        {children}
      </div>
    </header>
  );
}
