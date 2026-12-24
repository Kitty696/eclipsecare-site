import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { site } from '../config/site';

function AccessibilityPage() {
  return (
    <>
      <PageHeader
        title="Accessibility"
        intro="We want everyone to be able to use this website. This page explains the tools built into it, other ways to reach us and how to tell us if something gets in your way."
      />

      <div className="page-container py-14 lg:py-20">
        <div className="prose-page">
          <h2 className="!mt-0">Make the site easier to use</h2>
          <p>
            Choose <strong>Accessibility</strong> at the top of any page to:
          </p>
          <ul>
            <li>make the text larger</li>
            <li>switch to higher contrast</li>
            <li>underline every link</li>
            <li>add more space between lines</li>
            <li>have the page read aloud (choose “Stop reading”, or press the Escape key, to stop)</li>
            <li>print the page</li>
          </ul>
          <p>Your choices are remembered on your device for next time.</p>
          <p>
            There is also an <Link to="/easy-read">Easy Read version</Link> of the main information on this site.
          </p>

          <h2>How the site is built</h2>
          <ul>
            <li>Every page can be used with a keyboard, and a "Skip to main content" link is the first stop.</li>
            <li>Text can be enlarged in your browser without anything being cut off.</li>
            <li>Buttons and form fields are large enough to tap easily.</li>
            <li>Forms tell you plainly what needs fixing, and never time out.</li>
            <li>Movement on the page is small and plays once. It is switched off if your device asks for reduced motion, or if you choose “Less movement” in our accessibility menu.</li>
            <li>The typeface, Lexend, was designed to make reading easier.</li>
          </ul>
          <p>
            We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA. The site was checked against those guidelines while it was being built, but it has not
            been independently audited, so there may be barriers we have not found.
          </p>

          <h2>Other ways to reach us</h2>
          <h3>By phone or email</h3>
          <p>
            You never have to use a form. Call <a href={site.phoneHref}>{site.phone}</a> or email{' '}
            <a href={site.emailHref}>{site.email}</a>.
          </p>
          <h3>If you are d/Deaf or find it hard to hear or speak on the phone</h3>
          <p>
            You can contact us through the{' '}
            <a href="https://www.accesshub.gov.au/about-the-nrs" target="_blank" rel="noopener noreferrer">
              National Relay Service
            </a>
            . Choose the type of call that suits you and give them our number, {site.phone}.
          </p>
          <h3>If you would like an interpreter</h3>
          <p>
            Tell us when you contact us and let us know which language you need. You can also call the Translating and
            Interpreting Service (TIS National) on <a href="tel:131450">131 450</a>.
          </p>

          <h2>Tell us about a barrier</h2>
          <p>
            If any part of this website is hard for you to use, or you need information in a different format, please tell us. Call{' '}
            <a href={site.phoneHref}>{site.phone}</a>, email <a href={site.emailHref}>{site.email}</a> or use the{' '}
            <Link to="/feedback-and-complaints#feedback-form">feedback form</Link>.
          </p>
        </div>
      </div>
    </>
  );
}

export default AccessibilityPage;
