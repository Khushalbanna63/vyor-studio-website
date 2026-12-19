import React from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl } from "../config";
import { PageHero } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { ArrowUpRight, WhatsAppIcon } from "../components/Icons";

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-transparent text-white selection:bg-white/20">
      <SEO
        title={`404 - Page Not Found | ${siteConfig.brandName}`}
        description="The page you are looking for does not exist or has been moved."
        pathname="/404"
        noindex={true}
      />

      <PageHero
        tone="dusk"
        label="// 404 Error"
        heading="Lost in another dimension"
        subtitle="The page you're searching for does not exist or has been relocated to another dimension."
      />

      <section className="max-w-xl mx-auto px-6 pb-32 text-center">
        <Reveal delay={0.2}>
          <div className="liquid-glass rounded-[2rem] p-10 border border-white/10 space-y-6">
            <div className="font-heading italic text-7xl sm:text-8xl text-white/40 tracking-tight">
              404
            </div>

            <p className="text-sm text-white/80 font-light">
              Don't worry, all our main pages are running at full speed.
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/"
                className="px-6 py-3 rounded-full bg-white text-black font-medium text-sm hover:bg-white/90 transition-all active:scale-95"
              >
                Back to Home
              </Link>

              <Link
                to="/pricing"
                className="px-6 py-3 rounded-full liquid-glass text-white font-medium text-sm hover:bg-white/10 border border-white/20"
              >
                View Pricing
              </Link>

              <a
                href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I hit a missing page on your website.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full liquid-glass text-white font-medium text-sm flex items-center gap-2 hover:bg-white/10 border border-white/20"
              >
                <WhatsAppIcon size={16} className="text-[#25D366]" />
                <span>Ask on WhatsApp</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
