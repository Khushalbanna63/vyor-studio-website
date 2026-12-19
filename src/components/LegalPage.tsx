import React from "react";
import { Link } from "react-router-dom";
import { siteConfig } from "../config";
import { PageHero } from "./PageHero";
import { Reveal } from "./Reveal";
import { SEO } from "./SEO";

export interface LegalSection {
  heading: string;
  body: React.ReactNode;
}

/** One place for the look of every legal page (privacy, terms, refunds, cookies). */
export const LegalPage: React.FC<{
  seoTitle: string;
  seoDescription: string;
  pathname: string;
  heading: string;
  subtitle: string;
  sections: LegalSection[];
}> = ({ seoTitle, seoDescription, pathname, heading, subtitle, sections }) => (
  <div className="min-h-screen bg-transparent text-white selection:bg-white/20">
    <SEO title={seoTitle} description={seoDescription} pathname={pathname} />

    <PageHero tone="calm" label="// Legal" heading={heading} subtitle={subtitle} />

    <section className="max-w-4xl mx-auto px-5 sm:px-6 md:px-12 pb-24">
      <Reveal>
        <article className="legal-copy liquid-glass rounded-[1.5rem] p-6 sm:p-8 md:p-12 border border-white/10 space-y-8 text-sm md:text-base text-white/80 font-light leading-relaxed">
          <div className="text-xs font-mono text-white/50 border-b border-white/10 pb-4 flex flex-wrap gap-x-4 gap-y-1">
            <span>Last updated: {siteConfig.legalUpdated}</span>
            <span>
              {siteConfig.brandName} · {siteConfig.city}, Rajasthan, India
            </span>
          </div>

          {sections.map((s, i) => (
            <section key={s.heading} aria-labelledby={`legal-h-${i}`}>
              <h2 id={`legal-h-${i}`} className="font-heading italic text-2xl text-white mb-2">
                {i + 1}. {s.heading}
              </h2>
              <div className="space-y-2">{s.body}</div>
            </section>
          ))}

          <nav aria-label="Other policies" className="pt-6 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {siteConfig.legalLinks
              .filter((l) => l.path !== pathname)
              .map((l) => (
                <Link key={l.path} to={l.path} className="text-white/70 hover:text-white underline underline-offset-2">
                  {l.label}
                </Link>
              ))}
          </nav>
        </article>
      </Reveal>
    </section>
  </div>
);

/** Small helpers so policy text stays readable in the page files. */
export const Ul: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ul className="list-disc pl-5 space-y-1.5 text-white/75">{children}</ul>
);
export const B: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <strong className="text-white font-normal">{children}</strong>
);
export const Mail: React.FC = () => (
  <a href={`mailto:${siteConfig.email}`} className="text-white underline underline-offset-2 break-all">
    {siteConfig.email}
  </a>
);
