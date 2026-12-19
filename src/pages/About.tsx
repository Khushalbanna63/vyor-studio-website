import React from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl } from "../config";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { StarIcon, ShieldIcon, ClockIcon, GlobeIcon, ArrowUpRight, WhatsAppIcon } from "../components/Icons";
import { LightPage, LightHero, CornerDots, DarkCTA } from "../components/light/LightUI";

export const About: React.FC = () => {
  const values = [
    {
      title: "Transparent Pricing",
      desc: "Fixed one-time quotes in INR with no hidden retainers or surprise scope expansions. What you see is what you pay.",
      icon: <ShieldIcon size={20} />,
    },
    {
      title: "On-Time Delivery",
      desc: "We commit to concrete milestone schedules (7–15 days) and keep our promise through disciplined agile sprints.",
      icon: <ClockIcon size={20} />,
    },
    {
      title: "Made in India, for the World",
      desc: "Rooted in India's vibrant tech capital, we craft global-tier digital experiences optimized for local network conditions.",
      icon: <GlobeIcon size={20} />,
    },
    {
      title: "Long-Term Partnership",
      desc: "We don't vanish after launch day. You get direct WhatsApp warranty support and long-term evolutionary care.",
      icon: <StarIcon size={20} />,
    },
  ];

  return (
    <LightPage>
      <SEO
        title={`About ${siteConfig.brandName} | Web Studio in ${siteConfig.city}, India`}
        description={`Meet ${siteConfig.brandName}, a new founder-led web studio in ${siteConfig.city} building premium 2D and 3D websites with honest INR pricing.`}
        pathname="/about"
      />

      <LightHero
        label="About Us"
        heading="Small studio. Uncommon"
        italic="standards."
        subtitle={`A new, founder-led ${siteConfig.city} studio built on one belief: your website should be the most impressive thing your brand owns.`}
      />

      <div className="lu-wrap">
        {/* ================= Philosophy: dark statement + light story ================= */}
        <div className="lu-story">
          <Reveal duration={0.5} className="lu-cell">
            <div className="lu-dark lu-story-dark" style={{ width: "100%" }}>
              <span className="lu-kicker">Our Philosophy</span>
              <p className="lu-quote">
                Most websites look like carbon copies of each other. We engineer platforms that make visitors{" "}
                <em>stop, stare, and convert.</em>
              </p>
              <hr className="lu-divider" style={{ margin: "32px 0 24px" }} />
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
                <div>
                  <div className="lu-title" style={{ fontSize: 18 }}>
                    A founder-led studio
                  </div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>
                    Crafted in {siteConfig.city}, India · managed by {siteConfig.ownerName}
                  </div>
                </div>
                <span className="lu-pill">
                  <span className="lu-live-dot" />
                  Now accepting founding clients
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} duration={0.5} className="lu-cell">
            <div className="lu-card lu-story-light" style={{ padding: 36 }}>
              <CornerDots />
              <span className="lu-kicker" style={{ marginBottom: 16 }}>
                Our story
              </span>
              <p className="lu-text">
                Indian businesses are often stuck between two extremes: agencies that quote lakhs and take months, or
                cheap templates that break on mobile and look like everyone else.
              </p>
              <p className="lu-text">
                We started <strong style={{ color: "#2b2b2b", fontWeight: 500 }}>{siteConfig.brandName}</strong> to offer
                a third choice: beautifully crafted 2D and 3D websites with a fixed INR price, a clear timeline, and
                direct founder-to-founder conversations on WhatsApp.
              </p>
              <p className="lu-text">
                We are new, and we say so proudly. Instead of borrowed logos and invented reviews, we show our craft in
                four live 3D demos you can try right now, and we let our first clients' results speak for us.
              </p>
              <p className="lu-small" style={{ marginTop: "auto", paddingTop: 20 }}>
                {siteConfig.tagline}
              </p>
            </div>
          </Reveal>
        </div>

        {/* ================= Stats ================= */}
        <section className="lu-section">
          <Reveal duration={0.45}>
            <div className="lu-tray lu-grid-4">
              {siteConfig.stats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`lu-card lu-stat-card ${idx === 0 ? "is-ink" : ""}`}
                  style={{ textAlign: "center", alignItems: "center", padding: "30px 18px" }}
                >
                  <CornerDots />
                  <div className="lu-stat-value">{stat.value}</div>
                  <div className="lu-title" style={{ fontSize: 15, marginTop: 12 }}>
                    {stat.label}
                  </div>
                  <div className="lu-small" style={{ marginTop: 4 }}>
                    {stat.sub}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ================= Values ================= */}
        <section className="lu-section">
          <Reveal duration={0.4}>
            <div className="lu-section-head is-center">
              <span className="lu-kicker">Core principles</span>
              <h2 className="lu-h2">
                What we <em>stand for</em>
              </h2>
            </div>
          </Reveal>

          <div className="lu-tray lu-grid-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={0.05 * i} duration={0.45} className="lu-cell">
                <div className="lu-card is-hover">
                  <CornerDots />
                  <span className="lu-icon">{v.icon}</span>
                  <h3 className="lu-title" style={{ fontSize: 18, marginTop: 22 }}>
                    {v.title}
                  </h3>
                  <p className="lu-text" style={{ fontSize: 14 }}>
                    {v.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= Testimonials (appear once real reviews are added in src/config.ts) ================= */}
        {siteConfig.testimonials.length > 0 && (
          <section className="lu-section">
            <Reveal duration={0.4}>
              <div className="lu-section-head is-center">
                <span className="lu-kicker">Client voices</span>
                <h2 className="lu-h2">
                  Trusted across <em>India</em>
                </h2>
              </div>
            </Reveal>

            <div className="lu-tray lu-grid-2">
              {siteConfig.testimonials.map((test, index) => (
                <Reveal key={test.name} delay={0.05 * index} duration={0.45} className="lu-cell">
                  <div className="lu-card">
                    <CornerDots />
                    <div style={{ display: "flex", gap: 4, color: "#e0a526" }}>
                      {Array.from({ length: test.rating }).map((_, i) => (
                        <StarIcon key={i} size={15} />
                      ))}
                    </div>
                    <p className="lu-text" style={{ fontStyle: "italic" }}>
                      "{test.comment}"
                    </p>
                    <hr className="lu-divider" style={{ marginTop: "auto" }} />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                      <div>
                        <div className="lu-title" style={{ fontSize: 15 }}>
                          {test.name}
                        </div>
                        <div className="lu-small">
                          {test.role}, {test.company} ({test.city})
                        </div>
                      </div>
                      <span className="lu-tag">{test.planTaken}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <DarkCTA
          kicker="Let's talk"
          title={
            <>
              Let's craft something <em>unforgettable</em> together
            </>
          }
          text="Tell us about your brand vision, requirements, or upcoming launch."
        >
          <a
            href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I read about your studio and want to work together.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="lu-btn-light"
          >
            <WhatsAppIcon size={16} className="text-[#25D366]" />
            <span>Chat with Founders</span>
            <ArrowUpRight size={14} />
          </a>
          <Link to="/work" className="lu-btn-ghost">
            Try Our Demos
          </Link>
        </DarkCTA>
      </div>
    </LightPage>
  );
};
