import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig, getWhatsAppUrl } from "../config";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { ArrowUpRight, WhatsAppIcon } from "../components/Icons";
import { LightPage, LightHero, CornerDots, DarkCTA } from "../components/light/LightUI";

/* [Replace with real projects] */
// You can replace project data, screenshots, or live URLs in src/config.ts

type CategoryFilter = "All" | "2D" | "3D Mix" | "Custom";

export const Work: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<CategoryFilter>("All");

  const filterOptions: CategoryFilter[] = ["All", "2D", "3D Mix", "Custom"];

  const filteredProjects =
    selectedFilter === "All"
      ? siteConfig.projects
      : siteConfig.projects.filter((p) => p.category === selectedFilter);

  return (
    <LightPage>
      <SEO
        title={`Live 3D Website Demos | ${siteConfig.brandName}`}
        description={`Try our live 3D concept websites for skincare, jewellery, real estate and aerospace brands. Rotate, configure and explore them in your browser.`}
        pathname="/work"
      />

      <LightHero
        label="Live Demos"
        heading="Work you can"
        italic="touch"
        subtitle="Don't settle for screenshots. Spin, configure and explore our live 3D demos, then imagine your brand in their place."
      />

      <div className="lu-wrap">
        {/* ================= LIVE 3D DEMOS ================= */}
        <section id="demos">
          <Reveal duration={0.4}>
            <div className="lu-section-head" style={{ marginTop: 8 }}>
              <div>
                <span className="lu-kicker">Live 3D demos</span>
                <h2 className="lu-h2">
                  Try them <em>yourself</em>
                </h2>
              </div>
              <p className="lu-section-note">
                Fully working concept sites for fictional brands, built in real-time WebGL. Rotate, zoom, configure,
                add to cart. They run smoothly on phones too.
              </p>
            </div>
          </Reveal>

          <div className="lu-tray lu-grid-2">
            {siteConfig.demos.map((demo, i) => (
              <Reveal key={demo.slug} delay={0.06 * i} duration={0.45} className="lu-cell">
                <Link to={`/demo/${demo.slug}`} className="lu-card is-hover" aria-label={`Open the ${demo.title} live demo`}>
                  <div className={`lu-demo-media bg-gradient-to-br ${demo.gradient}`}>
                    {demo.image && (
                      <img
                        src={demo.image}
                        alt={`${demo.title} live demo preview`}
                        width={1280}
                        height={720}
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    <div className="lu-demo-shade" />
                    <div className="lu-demo-row">
                      <span className="lu-demo-badge">
                        <span className="lu-live-dot" />
                        Live 3D
                      </span>
                      <span className="lu-demo-industry">{demo.industry}</span>
                    </div>
                    <div style={{ position: "relative" }}>
                      <h3 className="lu-demo-title">{demo.title}</h3>
                      <div className="lu-demo-feats">
                        {demo.features.map((f) => (
                          <span key={f}>{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="lu-demo-foot">
                    <p className="lu-text" style={{ margin: 0 }}>
                      {demo.description}
                    </p>
                    <span className="lu-round-btn" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ================= CLIENT PROJECTS (once real projects are added in src/config.ts) ================= */}
        {siteConfig.projects.length > 0 && (
          <section className="lu-section">
            <Reveal duration={0.4}>
              <div className="lu-section-head">
                <div>
                  <span className="lu-kicker">Client projects</span>
                  <h2 className="lu-h2">
                    Recent <em>builds</em>
                  </h2>
                </div>
                <div className="lu-segment" role="tablist" aria-label="Filter projects">
                  {filterOptions.map((filter) => {
                    const isActive = selectedFilter === filter;
                    return (
                      <button
                        key={filter}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedFilter(filter)}
                        className={`lu-segment-btn ${isActive ? "is-active" : ""}`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="luFilterPill"
                            transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            className="lu-segment-pill"
                          />
                        )}
                        <span>{filter}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            <motion.div layout className="lu-tray lu-grid-3">
              <AnimatePresence>
                {filteredProjects.map((project) => (
                  <motion.div
                    layout
                    key={project.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="lu-cell"
                  >
                    <a
                      href={project.link}
                      target={project.link.startsWith("http") ? "_blank" : undefined}
                      rel={project.link.startsWith("http") ? "noopener noreferrer" : undefined}
                      onClick={(e) => {
                        if (project.link === "#") e.preventDefault();
                      }}
                      className="lu-card is-hover"
                    >
                      <CornerDots />
                      <div className={`lu-demo-media bg-gradient-to-br ${project.gradient}`}>
                        <div className="lu-demo-shade" />
                        <div className="lu-demo-row">
                          <span className="lu-demo-badge">{project.category}</span>
                          <span className="lu-demo-industry">{project.industry}</span>
                        </div>
                        <div className="lu-demo-row">
                          <span className="lu-demo-industry">{project.stats}</span>
                        </div>
                      </div>
                      <div style={{ paddingTop: 22 }}>
                        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                          <h3 className="lu-title">{project.title}</h3>
                          <span className="lu-num">{project.year}</span>
                        </div>
                        <p className="lu-small" style={{ margin: "4px 0 0" }}>
                          {project.client}
                        </p>
                        <p className="lu-text">{project.description}</p>
                        <hr className="lu-divider" />
                        <div className="lu-tags">
                          {project.tags.map((tag) => (
                            <span key={tag} className="lu-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </a>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </section>
        )}

        <DarkCTA
          kicker="Your turn"
          title={
            <>
              Imagine your brand <em>here.</em>
            </>
          }
          text="Share your favorite reference link or ideas with our studio lead on WhatsApp."
        >
          <a
            href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I tried your live demos and want a website like these.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="lu-btn-light"
          >
            <WhatsAppIcon size={16} className="text-[#25D366]" />
            <span>Discuss Your Project</span>
            <ArrowUpRight size={14} />
          </a>
          <Link to="/pricing" className="lu-btn-ghost">
            See Pricing
          </Link>
        </DarkCTA>
      </div>
    </LightPage>
  );
};
