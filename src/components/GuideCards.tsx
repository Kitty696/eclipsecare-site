import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { guidePath, type Guide } from '../data/guides';

/** Links to guides, as a row of cards. `level` keeps the page's headings in order. */
export default function GuideCards({ items, level: Heading = 'h3' }: { items: Guide[]; level?: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((guide) => (
        <li key={guide.slug}>
          <Link
            to={guidePath(guide.slug)}
            className="lift group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 transition-colors duration-150 hover:border-tone-600 hover:bg-tone-50"
          >
            <Heading className="text-xl font-bold text-gray-900">{guide.title}</Heading>
            <p className="mt-2 flex-1 text-gray-700">{guide.intro}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-primary-700">
              Read the guide
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
