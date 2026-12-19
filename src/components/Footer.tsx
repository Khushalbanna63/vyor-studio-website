import React from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl, getMailtoUrl, getPhoneUrl } from "../config";
import { WhatsAppIcon, MailIcon, PhoneIcon, ArrowUpRight, ShieldIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { openCookieSettings } from "./CookieBanner";

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-white/10 bg-transparent text-white pt-20 pb-12 overflow-hidden">
      {/* Subtle background ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-40 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at top, rgba(255,255,255,0.035) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 pb-16 border-b border-white/10">
            {/* Column 1: Brand, Tagline, Location */}
            <div className="flex flex-col gap-4">
              <div className="relative h-16 w-52 overflow-hidden">
                <img
                  loading="lazy"
                  src={`${import.meta.env.BASE_URL}brand/vyor-logo.webp`}
                  width={640}
                  height={349}
                  decoding="async"
                  alt={`${siteConfig.brandName} — Website Design & Development`}
                  className="absolute left-0 top-1/2 w-full max-w-none -translate-y-1/2 opacity-95 brightness-0 invert sepia saturate-[0.5] hue-rotate-[345deg] drop-shadow-[0_2px_12px_rgba(242,225,190,0.2)]"
                />
              </div>
              <p className="text-white/80 text-sm font-light leading-relaxed">
                {siteConfig.tagline}
              </p>
              <p className="text-white/60 text-xs font-light">
                {siteConfig.locationDisplay}
              </p>

              <div className="pt-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass text-xs text-white/80">
                  <ShieldIcon size={14} className="text-white/70" />
                  <span>Fixed price · No hidden charges</span>
                </div>
              </div>
            </div>

            {/* Column 2: Pages */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs uppercase tracking-widest text-white/50 font-medium">
                Pages
              </h4>
              <ul className="flex flex-col gap-2.5 text-sm">
                {siteConfig.navLinks.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="text-white/80 hover:text-white transition-colors inline-flex items-center gap-1 group"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight
                        size={13}
                        className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-white/60"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Legal */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs uppercase tracking-widest text-white/50 font-medium">
                Legal & Policies
              </h4>
              <ul className="flex flex-col gap-2.5 text-sm">
                {siteConfig.legalLinks.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="text-white/80 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={openCookieSettings}
                    className="text-white/80 hover:text-white transition-colors text-left"
                  >
                    Cookie Settings
                  </button>
                </li>
              </ul>
              <p className="text-xs text-white/50 mt-3 font-light leading-relaxed">
                Clear 50/50 payment split, written quote before we start, and full ownership of your site once it is paid for.
              </p>
            </div>

            {/* Column 4: Contact */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs uppercase tracking-widest text-white/50 font-medium">
                Contact & Support
              </h4>
              <ul className="flex flex-col gap-3 text-sm">
                <li>
                  <a
                    href={getWhatsAppUrl("Hi! I'd like to inquire about a website project.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-white/90 hover:text-white transition-colors group"
                  >
                    <WhatsAppIcon size={16} className="text-[#25D366]" />
                    <span>{siteConfig.whatsAppDisplay}</span>
                    <span className="text-[10px] text-[#25D366] bg-[#25D366]/10 px-2 py-0.5 rounded-full ml-auto">
                      Fastest
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={getMailtoUrl()}
                    className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                  >
                    <MailIcon size={16} className="text-white/60" />
                    <span>{siteConfig.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={getPhoneUrl()}
                    className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                  >
                    <PhoneIcon size={16} className="text-white/60" />
                    <span>{siteConfig.phoneDisplay}</span>
                  </a>
                </li>
                <li className="pt-2 text-xs text-white/50 font-light">
                  Working Hours: {siteConfig.hours}
                </li>
              </ul>
            </div>
          </div>
        </Reveal>

        {/* Bottom Line */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60 font-light">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved. Managed by{" "}
            <span className="text-white/85">{siteConfig.ownerName}</span>. Made in {siteConfig.city}, India.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-white/60">Payments only via UPI &amp; bank transfer to details we share in writing</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
