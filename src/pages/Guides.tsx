import PageHeader from '../components/PageHeader';
import GuideCards from '../components/GuideCards';
import Picture from '../components/Picture';
import ContactBand from '../components/ContactBand';
import { guides } from '../data/guides';
import { helplines } from '../config/site';

function Guides() {
  return (
    <>
      <PageHeader
        title="NDIS guides"
        intro="Plain-language answers to the questions people ask about plans, providers and prices. Each guide lists its sources, so you can check it yourself."
      />
      <div className="page-container py-14 lg:py-20">
        <GuideCards items={guides} level="h2" />

        <section className="mt-16 grid items-center gap-x-16 gap-y-8 lg:grid-cols-2" aria-labelledby="general-heading">
          <Picture name="guides" alt="" />
          <div>
            <h2 id="general-heading" className="section-heading">
              General information, not advice
            </h2>
            <p className="mt-5 max-w-measure text-lg text-gray-800">
              These guides are written by Eclipsecare, not by the NDIS. Rules and prices change, and every plan is different. For
              questions about your own plan, call the NDIA on{' '}
              <a href={helplines.ndia.href} className="link">
                {helplines.ndia.phone}
              </a>
              .
            </p>
          </div>
        </section>
      </div>
      <ContactBand heading="Still not sure?" text="Ask us. If it is something we cannot help with, we will tell you who can." />
    </>
  );
}

export default Guides;
