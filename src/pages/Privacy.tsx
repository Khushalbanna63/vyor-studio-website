import React from "react";
import { Link } from "react-router-dom";
import { siteConfig } from "../config";
import { LegalPage, Ul, B, Mail } from "../components/LegalPage";

export const Privacy: React.FC = () => (
  <LegalPage
    seoTitle={`Privacy Policy | ${siteConfig.brandName}`}
    seoDescription={`How ${siteConfig.brandName} collects, uses, stores and protects your personal data under India's Digital Personal Data Protection Act, 2023 and the IT Act, 2000.`}
    pathname="/privacy"
    heading="Privacy Policy"
    subtitle="What we collect, why we collect it, who sees it, and how you stay in control."
    sections={[
      {
        heading: "Who we are",
        body: (
          <p>
            {siteConfig.brandName} is a website design studio based in {siteConfig.city}, Rajasthan, India, managed by{" "}
            {siteConfig.ownerName}. For your personal data we are the "Data Fiduciary" under India's Digital Personal
            Data Protection Act, 2023 ("DPDP Act"). This policy also follows the Information Technology Act, 2000 and
            the IT (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011.
          </p>
        ),
      },
      {
        heading: "What we collect",
        body: (
          <>
            <p>We only collect what you choose to give us:</p>
            <Ul>
              <li>
                <B>Enquiry form:</B> your name, WhatsApp/mobile number, email (optional), the plan and services you
                pick, your timeline and your project description.
              </li>
              <li>
                <B>WhatsApp, phone and email:</B> whatever you send us in those conversations.
              </li>
              <li>
                <B>Clients:</B> billing name and address, payment records, and the content, logos and access details
                you share so we can build your website.
              </li>
              <li>
                <B>Technical data:</B> like every website, our hosting provider automatically receives your IP address,
                browser type and the pages requested, in short-lived server logs used for security.
              </li>
            </Ul>
            <p>
              We do not use analytics, advertising or tracking cookies, and we do not collect sensitive data such as
              passwords to your personal accounts, bank or card details, health or biometric data through this website.
            </p>
          </>
        ),
      },
      {
        heading: "Why we use it",
        body: (
          <>
            <Ul>
              <li>To reply to your enquiry and send you a quote (the reason you contacted us).</li>
              <li>To plan, build, deliver and support your website if you become a client.</li>
              <li>To issue invoices and receipts and keep the records Indian law requires.</li>
              <li>To keep this website secure and block spam and abuse.</li>
            </Ul>
            <p>
              We never sell, rent or trade your data, and we do not send marketing messages unless you ask for them.
              You can tell us to stop contacting you at any time.
            </p>
          </>
        ),
      },
      {
        heading: "Your consent",
        body: (
          <p>
            When you send the enquiry form or message us, you consent to us using your details for the purposes above.
            You can withdraw that consent at any time by emailing <Mail /> or messaging us on WhatsApp at{" "}
            {siteConfig.whatsAppDisplay}. Withdrawing is as easy as giving consent; it does not affect anything we did
            before, and we may still keep records the law requires us to keep.
          </p>
        ),
      },
      {
        heading: "Who we share it with",
        body: (
          <>
            <p>
              Only with the service providers we need to run the studio, each bound by their own privacy and security
              terms, and only for the purposes above:
            </p>
            <Ul>
              <li>
                <B>Google (Google Workspace / Gmail / Sheets):</B> enquiry form submissions are stored in our private
                Google Sheet and emailed to us.
              </li>
              <li>
                <B>WhatsApp (Meta):</B> when you chat with us on WhatsApp, or when an enquiry is forwarded to our
                WhatsApp.
              </li>
              <li>
                <B>Our website host and content delivery networks:</B> they serve this website and its videos, and see
                technical data such as your IP address.
              </li>
              <li>
                <B>Google Fonts:</B> the website's fonts load from Google's servers, which receive your IP address.
              </li>
              <li>
                <B>Government authorities:</B> only if Indian law requires it.
              </li>
            </Ul>
            <p>
              Some of these providers store data on servers outside India. We only use well-known providers with strong
              security, and we will follow any transfer restrictions notified by the Government of India.
            </p>
          </>
        ),
      },
      {
        heading: "How long we keep it",
        body: (
          <Ul>
            <li>Enquiries that do not become projects: deleted within 12 months of our last conversation.</li>
            <li>Client project files and conversations: kept while the project and support period run, then deleted on request.</li>
            <li>Invoices and payment records: kept for the period required by Indian tax and accounting laws.</li>
            <li>Server logs held by our host: kept for the host's short standard period.</li>
          </Ul>
        ),
      },
      {
        heading: "How we protect it",
        body: (
          <p>
            We follow reasonable security practices: the website runs only over HTTPS, enquiry data goes to accounts
            protected with strong passwords and two-step verification, access is limited to the studio, and we never
            ask you to share passwords over open channels. No method of sending or storing data is 100% secure, but if a
            personal-data breach ever affects you, we will inform you and the Data Protection Board of India as the law
            requires.
          </p>
        ),
      },
      {
        heading: "Your rights",
        body: (
          <>
            <p>Under the DPDP Act you can ask us to:</p>
            <Ul>
              <li><B>Access:</B> get a summary of the personal data we hold about you and how we use it.</li>
              <li><B>Correct or update</B> anything that is wrong or incomplete.</li>
              <li><B>Erase</B> your data when it is no longer needed (except records the law makes us keep).</li>
              <li><B>Withdraw consent</B> at any time.</li>
              <li><B>Nominate</B> another person to use these rights for you in case of death or incapacity.</li>
              <li><B>Raise a grievance</B> with us, and if you are not satisfied, complain to the Data Protection Board of India.</li>
            </Ul>
            <p>
              Visitors from other countries (for example the EU or UK) can use the equivalent rights under their local
              laws by contacting us the same way.
            </p>
          </>
        ),
      },
      {
        heading: "Cookies and browser storage",
        body: (
          <p>
            We do not use tracking or advertising cookies. The site keeps a few small, essential items in your browser
            (your cookie-notice choice, an unsent form draft, and an anti-spam counter). Details are in our{" "}
            <Link to="/cookies" className="text-white underline underline-offset-2">
              Cookie Policy
            </Link>
            .
          </p>
        ),
      },
      {
        heading: "Children",
        body: (
          <p>
            Our services are meant for businesses and adults. We do not knowingly collect data from anyone under 18. If
            you believe a child has sent us their details, contact us and we will delete them.
          </p>
        ),
      },
      {
        heading: "Grievance Officer",
        body: (
          <>
            <p>For any privacy question, request or complaint, contact our Grievance Officer:</p>
            <div className="mt-3 p-4 rounded-xl liquid-glass border border-white/10 text-xs sm:text-sm space-y-1">
              <div>
                <span className="text-white/50">Name:</span> {siteConfig.ownerName}
              </div>
              <div>
                <span className="text-white/50">Email:</span> <Mail />
              </div>
              <div>
                <span className="text-white/50">Location:</span> {siteConfig.city}, Rajasthan, India
              </div>
              <div>
                <span className="text-white/50">Response:</span> we acknowledge within 72 hours and resolve within 30 days
              </div>
            </div>
          </>
        ),
      },
      {
        heading: "Changes to this policy",
        body: (
          <p>
            If we change this policy, we will update the date at the top of this page. Significant changes will be
            highlighted on the website.
          </p>
        ),
      },
    ]}
  />
);
