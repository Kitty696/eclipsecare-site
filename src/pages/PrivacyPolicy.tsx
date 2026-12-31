import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { helplines, site } from '../config/site';

function PrivacyPolicy() {
  return (
    <>
      <PageHeader
        title="Privacy policy"
        intro="This policy explains what personal information we collect, why, who we share it with and how you can see or correct it."
      />

      <div className="page-container py-14 lg:py-20">
        <div className="prose-page">
          <p className="!mt-0 text-gray-600">Last updated: December 2026</p>

          <h2>Who we are</h2>
          <p>
            {site.legalName} (ABN {site.abn}), trading as Eclipsecare, is a registered NDIS provider. We handle personal
            information in line with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.
          </p>

          <h2>What we collect</h2>
          <h3>If you contact us or are referred to us</h3>
          <p>
            Your name, how to reach you, what you would like help with, and anything else you choose to tell us. If someone refers
            you, we collect your first name and general area from them, and we ask them to confirm you have agreed.
          </p>
          <h3>If we support you</h3>
          <p>
            The information we need to deliver your supports safely. This usually includes your contact details, your NDIS number
            and the relevant parts of your plan, your goals and preferences, your emergency contacts, and health and disability
            information that is relevant to your support. Health and disability information is sensitive information, and we
            collect it only with your consent or where the law allows.
          </p>
          <h3>If you use this website</h3>
          <p>
            Messages you send through our forms or the chat (which gives set answers and is not a person), bookings you make through our booking calendar, and your account details if you
            use the participant portal. With your permission, we also count visits to pages so we can improve the site. One of
            the tools we use for this, PostHog, stores its records in the United States. It is told which public pages were
            opened, the site you came from and your type of device. It does not get your name, anything you type or
            anything from the participant portal. We do not use advertising cookies.
          </p>

          <h2>How we collect it</h2>
          <p>
            Mostly from you directly: in conversation, by phone or email, and through this website. Sometimes from other people,
            such as a family member, guardian, support coordinator or the NDIA, where you have agreed or the law allows.
          </p>

          <h2>Why we collect it</h2>
          <ul>
            <li>To reply to you and work out whether we can help</li>
            <li>To plan, deliver and review your supports</li>
            <li>To keep you and our workers safe</li>
            <li>To claim payment for supports and keep the records the law requires</li>
            <li>To handle feedback, complaints and incidents</li>
            <li>To meet our obligations as a registered NDIS provider</li>
          </ul>

          <h2>Who we share it with</h2>
          <p>We share personal information only when it is needed, and only what is needed. That can include:</p>
          <ul>
            <li>The workers who support you</li>
            <li>People you have asked us to involve, such as family, a guardian, your support coordinator or your plan manager</li>
            <li>The NDIA and the NDIS Quality and Safeguards Commission, where required</li>
            <li>Emergency services or health professionals, in an emergency</li>
            <li>Companies that provide the systems we use to run our service and this website, under agreements that require them to protect it</li>
          </ul>
          <p>
            Some of the systems we use may store information outside Australia. We do not sell personal information, and we do not
            use it for marketing without your consent.
          </p>

          <h2>How we look after it</h2>
          <p>
            We take reasonable steps to protect personal information from misuse, loss and unauthorised access. Access is limited
            to people who need it to do their job. We keep records for as long as the law requires and then destroy or de-identify
            them.
          </p>

          <h2>Seeing or correcting your information</h2>
          <p>
            You can ask to see the personal information we hold about you, and ask us to correct it if it is wrong. Contact us
            using the details below. We will respond within a reasonable time, and if we cannot give you access we will explain
            why.
          </p>

          <h2>Privacy questions and complaints</h2>
          <p>
            If you have a question or think we have mishandled your information, contact us first so we can try to fix it:{' '}
            <a href={site.phoneHref}>{site.phone}</a> or <a href={site.emailHref}>{site.email}</a>.
          </p>
          <p>
            If you are not satisfied with our response, you can complain to the {helplines.oaic.name} on{' '}
            <a href={helplines.oaic.href}>{helplines.oaic.phone}</a> or at{' '}
            <a href={helplines.oaic.url} target="_blank" rel="noopener noreferrer">
              oaic.gov.au
            </a>
            . You can also raise privacy concerns about an NDIS provider with the{' '}
            <Link to="/feedback-and-complaints">NDIS Commission</Link>.
          </p>

          <h2>Changes to this policy</h2>
          <p>We update this policy when our practices change. The date at the top shows when it was last updated.</p>
        </div>
      </div>
    </>
  );
}

export default PrivacyPolicy;
