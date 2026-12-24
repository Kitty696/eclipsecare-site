import React from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  CalendarDays,
  FileSignature,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Phone,
  PhoneCall,
  Scale,
  ShieldCheck,
  Siren,
  Smile,
  ThumbsDown,
  UserCheck,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import CalendlyButton from '../components/CalendlyButton';
import ServiceIcon from '../components/ServiceIcon';
import { servicePath, services } from '../data/services';
import { helplines, site } from '../config/site';

/** Short, plain wording for each service, used only on this page. */
const easyServices: Record<string, string> = {
  'personal-care': 'Help to shower, get dressed and eat.',
  'household-tasks': 'Help with cleaning, washing and cooking.',
  'community-participation': 'Help to see friends and do things you like.',
  transport: 'Help to get to places.',
  'shared-living-and-short-stays': 'Help when you live with other people, or stay away from home for a short time.',
  'life-skills': 'Help to learn new things, like cooking and using money.',
  'support-coordination': 'Help to understand your NDIS plan and find services.',
};

/** One idea: a picture on the left, one or two short sentences on the right. */
function Row({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-5 py-5">
      <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-tone-100 text-tone-700">
        <Icon className="h-9 w-9" aria-hidden="true" strokeWidth={1.75} />
      </span>
      <div className="space-y-2 pt-1 text-xl leading-relaxed text-gray-900">{children}</div>
    </li>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14" aria-labelledby={id}>
      <h2 id={id} className="text-3xl font-bold text-gray-900">
        {title}
      </h2>
      <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">{children}</ul>
    </section>
  );
}

function EasyRead() {
  return (
    <>
      <PageHeader title="Easy Read" intro="This page tells you about Eclipsecare in a way that is easy to read." />

      <div className="page-container py-14 lg:py-20">
        <div className="max-w-3xl">
          <ul className="divide-y divide-gray-200 border-y border-gray-200">
            <Row icon={MessagesSquare}>
              <p>We use short sentences.</p>
              <p>We use pictures to explain some ideas.</p>
            </Row>
            <Row icon={UsersRound}>
              <p>You can ask someone to help you read this page.</p>
            </Row>
          </ul>

          <Section id="er-who" title="Who we are">
            <Row icon={HeartHandshake}>
              <p>We are Eclipsecare.</p>
              <p>We support people with disability.</p>
            </Row>
            <Row icon={BadgeCheck}>
              <p>We are a registered NDIS provider.</p>
              <p>This means we must follow the rules of the NDIS Commission.</p>
            </Row>
            <Row icon={MapPin}>
              <p>We work in {site.serviceArea}.</p>
              <p>We support people of all ages, up to 65.</p>
              <p>You can ask to start with us now.</p>
            </Row>
          </Section>

          <section className="mt-14" aria-labelledby="er-help">
            <h2 id="er-help" className="text-3xl font-bold text-gray-900">
              How we can help
            </h2>
            <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
              {services.map((service) => (
                <li key={service.slug} className="flex items-start gap-5 py-5">
                  <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-tone-100 text-tone-700">
                    <ServiceIcon icon={service.icon} className="h-9 w-9" />
                  </span>
                  <div className="space-y-1 pt-1 text-xl leading-relaxed text-gray-900">
                    <p>{easyServices[service.slug]}</p>
                    <p>
                      <Link to={servicePath(service.slug)} className="link text-lg">
                        More about {service.title.toLowerCase()}
                      </Link>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <Section id="er-start" title="How to start">
            <Row icon={PhoneCall}>
              <p>1. Call us or send us a message.</p>
            </Row>
            <Row icon={MessageCircle}>
              <p>2. We talk about what you want.</p>
              <p>You can bring someone with you.</p>
            </Row>
            <Row icon={FileSignature}>
              <p>3. We write it down.</p>
              <p>This is called a service agreement.</p>
            </Row>
            <Row icon={Smile}>
              <p>4. Your support starts.</p>
            </Row>
          </Section>

          <Section id="er-rights" title="Your rights">
            <Row icon={UserCheck}>
              <p>You choose your supports.</p>
              <p>You choose who helps you.</p>
            </Row>
            <Row icon={ShieldCheck}>
              <p>You have the right to be safe.</p>
              <p>You have the right to be treated well.</p>
            </Row>
            <Row icon={Lock}>
              <p>Your information is private.</p>
            </Row>
            <Row icon={Scale}>
              <p>You can have someone speak up for you.</p>
              <p>This person is called an advocate.</p>
            </Row>
          </Section>

          <Section id="er-unhappy" title="If you are not happy">
            <Row icon={ThumbsDown}>
              <p>You can tell us.</p>
              <p>You will not get in trouble.</p>
            </Row>
            <Row icon={Phone}>
              <p>You can also call the NDIS Commission.</p>
              <p>
                <a href={helplines.ndisCommission.href} className="link text-2xl">
                  {helplines.ndisCommission.phone}
                </a>
              </p>
            </Row>
          </Section>

          <Section id="er-emergency" title="In an emergency">
            <Row icon={Siren}>
              <p>If you are in danger, call</p>
              <p>
                <a href="tel:000" className="link text-3xl">
                  000
                </a>
              </p>
            </Row>
          </Section>

          <Section id="er-contact" title="Contact us">
            <Row icon={Phone}>
              <p>Call us</p>
              <p>
                <a href={site.phoneHref} className="link text-2xl">
                  {site.phone}
                </a>
              </p>
            </Row>
            <Row icon={Mail}>
              <p>Email us</p>
              <p>
                <a href={site.emailHref} className="link break-all">
                  {site.email}
                </a>
              </p>
            </Row>
            <Row icon={CalendarDays}>
              <p>Book a time to talk. It is free.</p>
              <CalendlyButton className="btn-primary text-lg">Book a time</CalendlyButton>
            </Row>
          </Section>
        </div>
      </div>
    </>
  );
}

export default EasyRead;
