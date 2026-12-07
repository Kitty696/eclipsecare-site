import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import ContactBand from '../components/ContactBand';
import { helplines } from '../config/site';

const rights = [
  {
    title: 'To be treated with dignity and respect',
    text: 'You should be treated politely and fairly, whatever your disability, age, gender, sexuality, culture, language or beliefs.',
  },
  {
    title: 'To make your own choices',
    text: 'You decide what supports you receive, who provides them and when. You can have someone you trust help you decide.',
  },
  {
    title: 'To be safe',
    text: 'You have the right to supports that are free from violence, abuse, neglect and exploitation.',
  },
  {
    title: 'To privacy',
    text: 'Your personal information is yours. It should only be collected, used or shared in ways you have been told about.',
  },
  {
    title: 'To clear information',
    text: 'You should be told about your supports and their cost in a way you can understand, with time to ask questions.',
  },
  {
    title: 'To have an advocate',
    text: 'You can bring a family member, friend or independent advocate to any conversation with us.',
  },
  {
    title: 'To complain',
    text: 'You can tell us, or the NDIS Commission, when something is wrong. You should never be treated worse for speaking up.',
  },
  {
    title: 'To change or leave',
    text: 'You can change your supports or move to another provider. Your service agreement explains how.',
  },
];

function YourRights() {
  return (
    <>
      <PageHeader
        title="Your rights"
        intro="These rights apply with every NDIS provider, not only with us. If you ever feel they are not being respected, you can say so."
      />

      <div className="page-container py-14 lg:py-20">
        <section aria-labelledby="rights-heading">
          <h2 id="rights-heading" className="section-heading">
            You have the right
          </h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {rights.map((right) => (
              <li key={right.title} className="rounded-xl border-t-4 border-tone-500 bg-tone-50 p-6">
                <h3 className="text-xl font-bold text-gray-900">{right.title}</h3>
                <p className="mt-2 text-gray-800">{right.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-20 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <section aria-labelledby="part-heading">
            <h2 id="part-heading" className="section-heading">
              What we ask of you
            </h2>
            <ul className="mt-6 list-disc space-y-2.5 pl-6 text-lg text-gray-800 marker:text-tone-600">
              <li>Treat our workers with respect, as they must treat you.</li>
              <li>Tell us when your needs or your plan change.</li>
              <li>Let us know as early as you can if you need to cancel or move a support.</li>
              <li>Tell us if something is not working, so we can fix it.</li>
            </ul>
          </section>

          <section aria-labelledby="help-heading">
            <h2 id="help-heading" className="section-heading">
              Independent help
            </h2>
            <dl className="fact-list mt-6">
              <div>
                <dt>{helplines.advocacy.name}</dt>
                <dd>
                  <a href={helplines.advocacy.href} className="link">
                    {helplines.advocacy.phone}
                  </a>
                  <span className="block text-gray-600">Free, short-term advocacy support by phone.</span>
                </dd>
              </div>
              <div>
                <dt>{helplines.ndisCommission.name}</dt>
                <dd>
                  <a href={helplines.ndisCommission.href} className="link">
                    {helplines.ndisCommission.phone}
                  </a>
                  <span className="block text-gray-600">For concerns about any NDIS provider or worker.</span>
                </dd>
              </div>
              <div>
                <dt>{helplines.abuseHotline.name}</dt>
                <dd>
                  <a href={helplines.abuseHotline.href} className="link">
                    {helplines.abuseHotline.phone}
                  </a>
                  <span className="block text-gray-600">To report abuse or neglect of a person with disability.</span>
                </dd>
              </div>
            </dl>
            <p className="mt-6">
              <Link to="/feedback-and-complaints" className="link">
                How to give us feedback or make a complaint
              </Link>
            </p>
          </section>
        </div>
      </div>

      <ContactBand heading="Questions about your rights?" text="Ask us. If we cannot answer, we will point you to someone independent who can." />
    </>
  );
}

export default YourRights;
