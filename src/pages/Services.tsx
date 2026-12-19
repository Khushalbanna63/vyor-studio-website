import React from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl } from "../config";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { LightPage, LightHero, CornerDots, DarkCTA } from "../components/light/LightUI";
import {
  ImageIcon,
  MovieIcon,
  RupeeIcon,
  LightbulbIcon,
  StarIcon,
  GlobeIcon,
  ShieldIcon,
  WhatsAppIcon,
  ArrowUpRight,
} from "../components/Icons";

// Preview images for the three core services (captured from our live demos)
const serviceImages: Record<string, { src: string; alt: string }> = {
  "2d-design": { src: `${import.meta.env.BASE_URL}work/svc-2d-design.webp`, alt: "Example 2D brand website layout with product page" },
  "3d-development": { src: `${import.meta.env.BASE_URL}work/svc-3d-development.webp`, alt: "Interactive 3D drone model rendered in the browser" },
  ecommerce: { src: `${import.meta.env.BASE_URL}work/svc-ecommerce.webp`, alt: "Online store page with live product configurator and pricing" },
};

const getIcon = (iconName: string) => {
  switch (iconName) {
    case "ImageIcon":
      return <ImageIcon size={20} />;
    case "MovieIcon":
      return <MovieIcon size={20} />;
    case "RupeeIcon":
      return <RupeeIcon size={20} />;
    case "LightbulbIcon":
      return <LightbulbIcon size={20} />;
    case "StarIcon":
      return <StarIcon size={20} />;
    case "GlobeIcon":
      return <GlobeIcon size={20} />;
    case "ShieldIcon":
      return <ShieldIcon size={20} />;
    case "WhatsAppIcon":
      return <WhatsAppIcon size={20} />;
    default:
      return <ImageIcon size={20} />;
  }
};

const ServiceCard: React.FC<{ service: (typeof siteConfig.services)[number]; index: number }> = ({ service, index }) => (
  <article className="lu-card is-hover">
    <CornerDots />
    {serviceImages[service.id] && (
      <div className="lu-media">
        <img
          src={serviceImages[service.id].src}
          alt={serviceImages[service.id].alt}
          width={960}
          height={540}
          loading="lazy"
          decoding="async"
        />
      </div>
    )}
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span className="lu-icon">{getIcon(service.icon)}</span>
      <span className="lu-num">{String(index + 1).padStart(2, "0")}</span>
    </div>
    <h3 className="lu-title" style={{ marginTop: 22 }}>
      {service.title}
    </h3>
    <p className="lu-text">{service.description}</p>
    <div style={{ marginTop: "auto" }}>
      <hr className="lu-divider" />
      <div className="lu-tags">
        {service.tags.map((tag) => (
          <span key={tag} className="lu-tag">
            {tag}
          </span>
        ))}
      </div>
    </div>
  </article>
);

export const Services: React.FC = () => {
  const featured = siteConfig.services.filter((s) => serviceImages[s.id]);
  const more = siteConfig.services.filter((s) => !serviceImages[s.id]);

  return (
    <LightPage>
      <SEO
        title={`Web Design & 3D Development Services | ${siteConfig.brandName}`}
        description={`End-to-end 2D web design, 3D interactive development, e-commerce stores, and high-converting landing pages built for modern Indian businesses.`}
        pathname="/services"
      />

      <LightHero
        label="Services"
        heading="Every craft your brand needs to"
        italic="shine"
        subtitle="From refined 2D brand sites to immersive 3D experiences. One studio, every discipline, and one clear goal: growth you can measure."
      />

      <div className="lu-wrap">
        {/* Core services with previews */}
        <Reveal duration={0.4}>
          <div className="lu-section-head" style={{ marginTop: 8 }}>
            <div>
              <span className="lu-kicker">Core services</span>
              <h2 className="lu-h2">
                What we <em>build</em>
              </h2>
            </div>
            <p className="lu-section-note">{siteConfig.tagline} Fixed INR pricing and real people on WhatsApp.</p>
          </div>
        </Reveal>

        <div className="lu-tray lu-grid-3">
          {featured.map((service, i) => (
            <Reveal key={service.id} delay={0.06 * i} duration={0.45} className="lu-cell">
              <ServiceCard service={service} index={siteConfig.services.indexOf(service)} />
            </Reveal>
          ))}
        </div>

        {/* Supporting services */}
        <section className="lu-section">
          <Reveal duration={0.4}>
            <div className="lu-section-head">
              <div>
                <span className="lu-kicker">And everything around it</span>
                <h2 className="lu-h2">
                  Growth, care &amp; <em>automation</em>
                </h2>
              </div>
            </div>
          </Reveal>

          <div className="lu-tray lu-grid-3">
            {more.map((service, i) => (
              <Reveal key={service.id} delay={0.05 * i} duration={0.45} className="lu-cell">
                <ServiceCard service={service} index={siteConfig.services.indexOf(service)} />
              </Reveal>
            ))}
          </div>
        </section>

        <DarkCTA
          kicker="Ready to transform your brand?"
          title={
            <>
              Not sure where to begin? Let's find the right <em>fit</em> for your goals.
            </>
          }
        >
          <Link to="/pricing" className="lu-btn-light">
            View Plans &amp; Pricing
          </Link>
          <a
            href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'm interested in your services. Can we discuss a project?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="lu-btn-ghost"
          >
            <WhatsAppIcon size={16} className="text-[#25D366]" />
            <span>Chat on WhatsApp</span>
            <ArrowUpRight size={14} />
          </a>
        </DarkCTA>
      </div>
    </LightPage>
  );
};
