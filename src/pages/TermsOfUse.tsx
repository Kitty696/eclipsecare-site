import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { site } from '../config/site';

function TermsOfUse() {
  return (
    <>
      <PageHeader
        title="Website terms"
        intro="These terms apply to this website. The supports we provide to you are covered by your service agreement, not by this page."
      />

      <div className="page-container py-14 lg:py-20">
        <div className="prose-page">
          <p className="!mt-0 text-gray-600">Last updated: December 2026</p>

          <h2>About this website</h2>
          <p>
            This website is operated by {site.legalName} (ABN {site.abn}). By using it, you agree to these terms.
          </p>

          <h2>General information only</h2>
          <p>
            The information on this website is general. It is not advice about your NDIS plan, your health or your legal position.
            NDIS rules and prices change, so check the{' '}
            <a href="https://www.ndis.gov.au" target="_blank" rel="noopener noreferrer">
              NDIS website
            </a>{' '}
            or ask us before relying on anything here.
          </p>

          <h2>Our services</h2>
          <p>
            Nothing on this website is an offer to provide supports. Supports are provided under a written service agreement
            between you and Eclipsecare.
          </p>

          <h2>Messages, bookings and the participant portal</h2>
          <p>
            When you send a message, make a booking or use the participant portal, give us accurate information and keep your
            portal password to yourself. Do not use this website to send anything unlawful or harmful. This website is not
            monitored for emergencies: in an emergency, call 000.
          </p>

          <h2>Links to other websites</h2>
          <p>We link to other websites for your convenience. We do not control them and are not responsible for their content.</p>

          <h2>Ownership</h2>
          <p>
            The content of this website belongs to Eclipsecare or is used with permission. You may view and print it for your own
            use. Please ask before reusing it in any other way.
          </p>

          <h2>Our responsibility to you</h2>
          <p>
            We take care to keep this website accurate and available, but we cannot promise it will always be either. To the extent
            the law allows, we are not liable for loss caused by relying on this website. Nothing in these terms limits rights you
            have under the Australian Consumer Law.
          </p>

          <h2>Privacy</h2>
          <p>
            Our <Link to="/privacy-policy">privacy policy</Link> explains how we handle personal information.
          </p>

          <h2>Governing law</h2>
          <p>These terms are governed by the law of New South Wales, Australia.</p>

          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={site.phoneHref}>{site.phone}</a> or <a href={site.emailHref}>{site.email}</a>.
          </p>
        </div>
      </div>
    </>
  );
}

export default TermsOfUse;
