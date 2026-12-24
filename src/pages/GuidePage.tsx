import { useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import GuideCards from '../components/GuideCards';
import ContactBand from '../components/ContactBand';
import NotFound from './NotFound';
import { guides } from '../data/guides';
import { guideContent } from '../data/guideContent';

/** "2026-12-24" as "24 December 2026", the same on the server and in every browser. */
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function GuidePage() {
  const { slug = '' } = useParams();
  const index = guides.findIndex((item) => item.slug === slug);
  const guide = guides[index];
  const content = guideContent[slug];
  if (!guide || !content) return <NotFound />;

  const links = [...content.sections.map(({ id, heading }) => ({ id, heading })), { id: 'sources', heading: 'Sources' }];
  // The next three in the list, going back to the start at the end.
  const more = [1, 2, 3].map((step) => guides[(index + step) % guides.length]);

  return (
    <>
      <PageHeader title={guide.title} intro={guide.intro} trail={[{ label: 'NDIS guides', to: '/guides' }]}>
        <p className="mt-5 text-gray-700">
          By Eclipsecare. Last checked <time dateTime={guide.updated}>{longDate(guide.updated)}</time>.
        </p>
      </PageHeader>

      <div className="page-container grid gap-x-16 gap-y-10 py-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-20">
        <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
          <h2 className="text-sm font-semibold text-gray-600">On this page</h2>
          <ul className="mt-3 space-y-1 border-l-2 border-tone-200">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className="-ml-0.5 block border-l-2 border-transparent py-1.5 pl-4 text-gray-800 hover:border-tone-600 hover:text-tone-900"
                >
                  {link.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="prose-page">
          <section className="panel mb-12" aria-labelledby="short-heading">
            <h2 id="short-heading" className="!mt-0">
              In short
            </h2>
            <ul>
              {content.short.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
          {content.sections.map((section, position) => (
            <section key={section.id} id={section.id} tabIndex={-1}>
              <h2 className={position === 0 ? '!mt-0' : ''}>{section.heading}</h2>
              {section.body}
            </section>
          ))}
          <section id="sources" tabIndex={-1}>
            <h2>Sources</h2>
            <ul>
              {content.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-gray-700">
              This guide is general information, not advice about your plan. Rules and prices can change after the date above.
            </p>
          </section>
        </article>
      </div>

      <section className="bg-tone-50 py-14 lg:py-20" aria-labelledby="more-heading">
        <div className="page-container">
          <h2 id="more-heading" className="section-heading mb-8">
            More guides
          </h2>
          <GuideCards items={more} />
        </div>
      </section>

      <ContactBand />
    </>
  );
}

export default GuidePage;
