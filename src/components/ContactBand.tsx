import { Link } from 'react-router-dom';
import { CalendarDays, MessageSquareText, Phone } from 'lucide-react';
import CalendlyButton from './CalendlyButton';
import { site } from '../config/site';

interface ContactBandProps {
  heading?: string;
  text?: string;
}

/** The closing call to action used at the foot of most pages. */
export default function ContactBand({
  heading = 'Start with a conversation',
  text = 'Tell us about your situation and we will tell you plainly whether we can help. Bring a family member, carer or support coordinator if you like.',
}: ContactBandProps) {
  return (
    <section className="relative overflow-hidden bg-primary-900 text-white" aria-labelledby="contact-band-heading">
      {/* Crescent echoing the logo, tucked into the corner behind the text */}
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-primary-800" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-48 -left-40 h-80 w-80 rounded-full bg-primary-900" aria-hidden="true" />
      <div className="page-container relative grid items-center gap-10 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-20">
        <div>
          <h2 id="contact-band-heading" className="text-3xl font-bold md:text-4xl">
            {heading}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-primary-100">{text}</p>
        </div>
        <div className="flex flex-col gap-3">
          <CalendlyButton className="btn-accent text-lg">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            Book a free consultation
          </CalendlyButton>
          <a href={site.phoneHref} className="btn-on-dark text-lg">
            <Phone className="h-5 w-5" aria-hidden="true" />
            Call {site.phone}
          </a>
          <Link to="/contact#message" className="btn-on-dark text-lg">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            Send us a message
          </Link>
        </div>
      </div>
    </section>
  );
}
