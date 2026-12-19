import React from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl } from "../config";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { ClockIcon, ArrowUpRight, WhatsAppIcon } from "../components/Icons";
import { LightPage, LightHero, CornerDots, Sparkle, DarkCTA } from "../components/light/LightUI";

export const Process: React.FC = () => {
  return (
    <LightPage>
      <SEO
        title={`Our 5-Step Web Design Process | ${siteConfig.brandName}`}
        description={`Learn how our studio takes your website from discovery and 3D mockup to production code and live domain launch in 5 transparent steps.`}
        pathname="/process"
      />

      <LightHero
        label="How We Work"
        heading="Five steps. Zero"
        italic="guesswork."
        subtitle="A calm, transparent path from first conversation to launch day, designed for busy founders who value their time."
      />

      <div className="lu-wrap lu-wrap-narrow">
        {/* Vertical timeline */}
        <ol className="lu-timeline" style={{ listStyle: "none", margin: 0 }}>
          {siteConfig.processSteps.map((step, index) => (
            <li key={step.step} className="lu-step">
              <Reveal delay={0.05 * index} duration={0.45}>
                <span className="lu-step-node" aria-hidden="true">
                  {step.step}
                </span>
                <article className="lu-card is-hover">
                  <CornerDots />
                  <div className="lu-step-top">
                    <span className="lu-kicker">Step {step.step}</span>
                    <span className="lu-pill">
                      <ClockIcon size={13} />
                      {step.duration}
                    </span>
                  </div>

                  <h3 className="lu-h3-serif" style={{ marginTop: 12 }}>
                    {step.title}
                  </h3>
                  <p className="lu-text">{step.description}</p>

                  <hr className="lu-divider" />

                  <span className="lu-kicker" style={{ marginBottom: 12 }}>
                    Key deliverables
                  </span>
                  <ul className="lu-sparkle-list lu-deliverables">
                    {step.deliverables.map((deliv) => (
                      <li key={deliv}>
                        <Sparkle />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        <DarkCTA
          kicker="Step one starts here"
          title={
            <>
              Ready for step <em>one?</em>
            </>
          }
          text="Book a no-obligation 15-minute discovery call or drop your brief directly on WhatsApp."
        >
          <a
            href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'd like to book a Step 1 Discovery Call for our website.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="lu-btn-light"
          >
            <WhatsAppIcon size={16} className="text-[#25D366]" />
            <span>Start on WhatsApp</span>
            <ArrowUpRight size={14} />
          </a>
          <Link to="/pricing" className="lu-btn-ghost">
            Explore Pricing Plans
          </Link>
        </DarkCTA>
      </div>
    </LightPage>
  );
};
