import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import type { Tone } from '../../config/tones';

export interface AreaSection {
  to: string;
  label: string;
  tone: Tone;
  icon: LucideIcon;
  /** True for the area's first screen, so it is only highlighted on that exact address. */
  end?: boolean;
  /** A number to show beside the label, such as how many are new. */
  count?: number;
}

/** Side menu shared by the portal and the admin area. */
export default function AreaNav({ label, items }: { label: string; items: AreaSection[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
        {items.map((item) => (
          <li key={item.to} data-tone={item.tone}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-[3rem] items-center gap-3 rounded-lg border px-3 py-2 font-semibold transition-colors duration-150 lg:border-0 lg:border-l-4 ${
                  isActive
                    ? 'border-tone-500 bg-white text-gray-900 shadow lg:border-tone-500'
                    : 'border-gray-300 bg-white text-gray-800 hover:border-tone-500 lg:border-transparent lg:bg-transparent lg:hover:bg-white'
                }`
              }
            >
              <span className="icon-chip h-9 w-9">
                <item.icon className="h-5 w-5" aria-hidden="true" strokeWidth={1.75} />
              </span>
              <span className="flex-1">{item.label}</span>
              {item.count ? (
                <span className="rounded-full bg-accent-400 px-2 py-0.5 text-sm font-bold text-gray-900">
                  {item.count}
                  <span className="sr-only"> new</span>
                </span>
              ) : null}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
