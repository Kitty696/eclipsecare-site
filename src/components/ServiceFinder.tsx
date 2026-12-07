import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ServiceIcon from './ServiceIcon';
import { needs, servicePath, services } from '../data/services';

/**
 * "What do you need help with?" A set of tabs that sorts the services by
 * the need they meet, so people can find the right support in their own words.
 */
export default function ServiceFinder() {
  const [active, setActiveKey] = React.useState(needs[0].key);
  // The panel only fades once someone has changed tab, not when the page first appears.
  const [hasChanged, setHasChanged] = React.useState(false);
  const setActive = (key: typeof active) => {
    setActiveKey(key);
    setHasChanged(true);
  };
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const current = needs.find((need) => need.key === active)!;
  const matches = services.filter((service) => service.need === active);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const move = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!move) return;
    e.preventDefault();
    const next = (index + move + needs.length) % needs.length;
    setActive(needs[next].key);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="What do you need help with?" className="flex flex-wrap gap-2.5">
        {needs.map((need, index) => {
          const selected = need.key === active;
          return (
            <button
              key={need.key}
              ref={(el) => (tabRefs.current[index] = el)}
              type="button"
              role="tab"
              id={`need-tab-${need.key}`}
              aria-selected={selected}
              aria-controls="need-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(need.key)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className={`min-h-[3rem] rounded-full border-2 px-5 py-2 text-base font-semibold transition-colors duration-150 ${
                selected
                  ? 'border-primary-700 bg-primary-700 text-white'
                  : 'border-primary-200 bg-white text-primary-900 hover:border-primary-700'
              }`}
            >
              {need.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id="need-panel"
        aria-labelledby={`need-tab-${active}`}
        key={active}
        className={`mt-6 rounded-xl bg-white p-4 shadow-lg sm:p-8 ${hasChanged ? 'page-enter' : ''}`}
      >
        <p className="max-w-measure text-lg text-gray-700">{current.prompt}</p>
        <ul className={`mt-6 grid gap-4 ${matches.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {matches.map((service) => (
            <li key={service.slug}>
              <Link to={servicePath(service.slug)} className="group flex h-full gap-4 rounded-lg border border-gray-200 p-4 transition-colors sm:p-5 duration-150 hover:border-primary-700 hover:bg-primary-50">
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-800">
                  <ServiceIcon icon={service.icon} />
                </span>
                <span className="flex-1">
                  <span className="block text-xl font-bold text-gray-900">{service.title}</span>
                  <span className="mt-1 block text-gray-700">{service.short}</span>
                  <span className="mt-3 inline-flex items-center gap-1.5 font-semibold text-primary-700">
                    See what is included
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
