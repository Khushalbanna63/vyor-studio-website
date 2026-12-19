import React from "react";
import { Link } from "react-router-dom";
import { siteConfig } from "../config";
import { LegalPage, Ul, B, Mail } from "../components/LegalPage";

const plans = siteConfig.pricingPlans;
const revisions = ["1 revision round", "2 revision rounds", "3 revision rounds"];

export const Terms: React.FC = () => (
  <LegalPage
    seoTitle={`Terms of Service | ${siteConfig.brandName}`}
    seoDescription={`Terms of Service for ${siteConfig.brandName}: quotes, 50/50 payments, revisions, delivery, ownership, hosting, liability and governing law.`}
    pathname="/terms"
    heading="Terms of Service"
    subtitle="Plain-language terms for using this website and for every 2D and 3D website project."
    sections={[
      {
        heading: "About these terms",
        body: (
          <p>
            These terms apply to anyone using this website and to every project with {siteConfig.brandName}, a website
            design studio in {siteConfig.city}, Rajasthan, India, managed by {siteConfig.ownerName} ("we", "us"). By
            using the website or approving a quote, you ("you", "the client") agree to them. If a written quote or
            agreement we both accept says something different, that document wins for that project.
          </p>
        ),
      },
      {
        heading: "Prices, quotes and what this website is",
        body: (
          <>
            <p>
              Prices on this website are in Indian Rupees and are starting prices for the scope described. A project
              starts only after we send a written quote (on WhatsApp or email) and you accept it. Nothing on this
              website is a binding offer by itself, and we may update prices for future quotes at any time. A quote you
              have accepted will not change unless you change the scope.
            </p>
            <p>
              We are not registered for GST, so no GST is charged. If we register in future, quotes issued after that
              will show any GST separately.
            </p>
          </>
        ),
      },
      {
        heading: "Payments (50 / 50)",
        body: (
          <>
            <Ul>
              <li>
                <B>50% advance</B> to book your slot and start discovery and design.
              </li>
              <li>
                <B>50% balance</B> once you approve the finished website on our preview (staging) link, before it goes
                live on your domain and files are handed over.
              </li>
            </Ul>
            <p>
              Payments are accepted by UPI or IMPS/NEFT bank transfer to the details we share with you in writing. We
              will never ask you to pay to any other account or through a link sent by someone else; if in doubt, call
              us on {siteConfig.phoneDisplay} before paying. A written invoice and receipt are issued for every payment.
            </p>
          </>
        ),
      },
      {
        heading: "Revisions and scope",
        body: (
          <>
            <Ul>
              {plans.map((p, i) => (
                <li key={p.id}>
                  <B>{p.name}:</B> {revisions[i] ?? "as stated in your quote"}.
                </li>
              ))}
            </Ul>
            <p>
              A revision round is one consolidated list of changes to the agreed pages: layout, text, colours, images
              and animations. New pages or features asked for after the quote are charged at our add-on rates, and we
              always tell you the price before doing the work.
            </p>
          </>
        ),
      },
      {
        heading: "Timelines and your part",
        body: (
          <p>
            Typical timelines are {plans.map((p) => `${p.delivery} (${p.name})`).join(", ")}. The clock starts when we
            have the advance and everything we need from you (text, logo, photos, access details). If feedback or
            content is delayed, the launch date moves by the same amount. If a project is paused by the client for more
            than 60 days without notice, we may close it, and work already done is charged.
          </p>
        ),
      },
      {
        heading: "Ownership of the website",
        body: (
          <>
            <p>
              Once the full payment is received, you own the final design, the website's custom code and the files we
              created for your project. Until then, all rights stay with us.
            </p>
            <p>
              This does not include third-party items, which stay under their own licences: open-source libraries,
              fonts, stock images or videos, plugins and hosting services. We only use items that allow commercial use
              and will tell you about any that need a paid licence. Our own general tools, templates and know-how
              remain ours and may be reused in other projects.
            </p>
            <p>
              We may show the finished website in our portfolio and social media. Tell us in writing if you would like
              us not to, and we will respect that.
            </p>
          </>
        ),
      },
      {
        heading: "Your content",
        body: (
          <p>
            You confirm that you own or have permission to use all text, images, logos, trademarks and other material
            you give us, and that your website and business comply with Indian law. You are responsible for that
            content and agree to cover us for any claim caused by it. We may refuse to build or publish anything
            unlawful, misleading, defamatory or infringing.
          </p>
        ),
      },
      {
        heading: "Hosting, domain and third-party services",
        body: (
          <p>
            Where a plan includes free hosting for one year, we set it up on a reputable cloud host in your name or
            ours, on that provider's free or standard tier and terms. After the first year you can continue with the
            host directly, move to a maintenance plan, or move the site elsewhere; we will help you transfer it. Your
            domain name should be registered in your name and you pay its renewal. We are not responsible for outages,
            price changes or policy changes of hosts, domain registrars, WhatsApp, Google or other third-party services.
          </p>
        ),
      },
      {
        heading: "Support and warranty",
        body: (
          <p>
            We fix bugs in the work we delivered free of charge during your plan's support period (shown on the{" "}
            <Link to="/pricing" className="text-white underline underline-offset-2">
              pricing page
            </Link>
            ). This does not cover changes you or others make to the site, new features, third-party service changes,
            or problems caused by your hosting, domain or content. After the support period, help is available through
            our monthly maintenance add-on or at an agreed price.
          </p>
        ),
      },
      {
        heading: "Confidentiality",
        body: (
          <p>
            We keep your business information, unreleased products and login details confidential, use them only for
            your project, and ask you to change any passwords you shared once the project is handed over.
          </p>
        ),
      },
      {
        heading: "Limitation of liability",
        body: (
          <p>
            We build every website with care, but we cannot guarantee any particular sales, rankings or business
            results. To the extent the law allows, our total liability for any project is limited to the amount you
            paid us for that project, and we are not liable for indirect losses such as lost profit, lost data or lost
            business. Nothing here limits any right you have that cannot be excluded under Indian law, including the
            Consumer Protection Act, 2019.
          </p>
        ),
      },
      {
        heading: "Cancellation and refunds",
        body: (
          <p>
            Cancellations and refunds follow our{" "}
            <Link to="/refund-policy" className="text-white underline underline-offset-2">
              Refund Policy
            </Link>
            .
          </p>
        ),
      },
      {
        heading: "Using this website",
        body: (
          <>
            <p>
              The live 3D demos on this website (such as Aura Botanicals, Zora Fine Jewels, Meridian Living and Vayu
              Aerodynamics) are concept sites for fictional brands, made by us to show our work. Their products, prices
              and bookings are not real, and no order or payment made in a demo is processed.
            </p>
            <p>
              The design, code, text, images and videos of this website belong to {siteConfig.brandName} or our
              licensors. Please do not copy, scrape, frame or reuse them without written permission, try to break or
              overload the website, or send spam through our forms.
            </p>
          </>
        ),
      },
      {
        heading: "Events outside our control",
        body: (
          <p>
            Neither of us is responsible for delays caused by events beyond reasonable control, such as natural
            disasters, illness, internet or power outages, or government action. We will keep you informed and agree a
            new timeline.
          </p>
        ),
      },
      {
        heading: "Governing law and disputes",
        body: (
          <p>
            These terms are governed by the laws of India. If a disagreement comes up, please contact us first and we
            will try in good faith to settle it within 30 days. If it cannot be settled, the courts at {siteConfig.city},
            Rajasthan will have jurisdiction, without affecting your right to approach a consumer commission where the
            law allows.
          </p>
        ),
      },
      {
        heading: "Changes and contact",
        body: (
          <p>
            We may update these terms; the date at the top shows the latest version, and a project always follows the
            terms in force when its quote was accepted. Questions: <Mail /> or WhatsApp {siteConfig.whatsAppDisplay}.
          </p>
        ),
      },
    ]}
  />
);
