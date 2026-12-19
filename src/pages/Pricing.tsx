import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig, formatINR, getWhatsAppUrl, getMailtoUrl } from "../config";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { PackageSection } from "../components/pricing/PackageSection";
import {
  ShieldIcon,
  PlusIcon,
  WhatsAppIcon,
  MailIcon,
} from "../components/Icons";

export const Pricing: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const comparisonRows = [
    {
      feature: "Number of Pages",
      d2: "Up to 5 Pages",
      d3: "Up to 7 Pages",
      custom: "Up to 12+ Pages / Custom",
    },
    {
      feature: "Design Type",
      d2: "Custom 2D UI/UX",
      d3: "2D + 3D Elements",
      custom: "Bespoke 3D & Spatial Design",
    },
    {
      feature: "3D Elements",
      d2: "—",
      d3: "3D Hero or 360° Viewer",
      custom: "Multi-scene Custom 3D & Shaders",
    },
    {
      feature: "Revision Rounds",
      d2: "1 Round",
      d3: "2 Rounds",
      custom: "3 Rounds (Priority)",
    },
    {
      feature: "Support Period",
      d2: "Launch Warranty",
      d3: "30 Days Free Support",
      custom: "90 Days Priority Support",
    },
    {
      feature: "Estimated Delivery",
      d2: "7–10 Days",
      d3: "12–15 Days",
      custom: "3–4 Weeks",
    },
    {
      feature: "Custom Features (Booking/Payments)",
      d2: "—",
      d3: "Standard Integrations",
      custom: "Full Custom Logic & CMS",
    },
    {
      feature: "Hosting & SSL Setup",
      d2: "1 Year Cloud Hosting",
      d3: "1 Year Cloud Hosting",
      custom: "Dedicated Cloud Setup",
    },
    {
      feature: "Invoice & Payment Receipt",
      d2: "Included",
      d3: "Included",
      custom: "Included",
    },
  ];

  return (
    <div className="relative min-h-screen bg-transparent text-white selection:bg-white/20">
      <SEO
        title={`Website Design Pricing in India | ₹5,999 – ₹12,999 | ${siteConfig.brandName}`}
        description="Transparent website design pricing in INR. 2D & 3D packages starting at ₹5,999 with no hidden charges, WhatsApp-first support, and fast delivery."
        pathname="/pricing"
      />

      <div className="relative z-10">
        {/* "What package fits you?" plan cards (light pixel-art design) */}
        <PackageSection />

        {/* ========================================================
            COMPARISON TABLE (Liquid Glass, Horizontal Scroll)
           ======================================================== */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-16">
          <Reveal>
            <div className="text-center mb-12">
              <h2 className="font-heading italic text-3xl sm:text-4xl text-white">
                Plan Comparison
              </h2>
              <p className="text-sm text-white/70 font-light mt-2">
                Detailed breakdown of scope, assets, and service levels
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08} duration={0.4}>
            <div className="liquid-glass rounded-[1.5rem] p-4 sm:p-8 overflow-x-auto shadow-2xl">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/15 text-sm uppercase tracking-wider text-white/60">
                    <th className="py-4 px-4 font-normal">Feature</th>
                    <th className="py-4 px-4 font-normal">2D Website</th>
                    <th className="py-4 px-4 font-normal text-white">
                      3D Mix <span className="text-[11px] text-amber-200/90">(Popular)</span>
                    </th>
                    <th className="py-4 px-4 font-normal">Fully Customised</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-sm font-light text-white/90">
                  {comparisonRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-4 px-4 font-medium text-white/80">{row.feature}</td>
                      <td className="py-4 px-4">{row.d2}</td>
                      <td className="py-4 px-4 text-white font-normal bg-white/[0.02]">
                        {row.d3}
                      </td>
                      <td className="py-4 px-4">{row.custom}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </section>

        {/* ========================================================
            ADD-ONS GRID (4 Small Liquid Glass Cards)
           ======================================================== */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-12">
          <Reveal>
            <div className="text-center mb-10">
              <h2 className="font-heading italic text-3xl sm:text-4xl text-white">
                Optional Add-ons
              </h2>
              <p className="text-sm text-white/70 font-light mt-2">
                Customize your package with modular creative & technical extensions
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {siteConfig.addOns.map((addon, index) => (
              <Reveal key={addon.title} delay={0.1 * index}>
                <div className="liquid-glass rounded-[1.25rem] p-6 flex flex-col justify-between h-full hover:bg-white/[0.03] transition-all">
                  <div>
                    <h4 className="text-base font-medium text-white">{addon.title}</h4>
                    <p className="text-xs text-white/70 font-light mt-2 leading-relaxed">
                      {addon.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 flex items-baseline justify-between">
                    <span className="font-heading italic text-2xl text-white">
                      {formatINR(addon.price)}
                    </span>
                    <span className="text-xs text-white/70">{addon.unit}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ========================================================
            HOW PAYMENT WORKS STRIP
           ======================================================== */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-12">
          <Reveal>
            <div className="liquid-glass rounded-[1.5rem] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 border border-white/15">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full liquid-glass-strong flex items-center justify-center text-white shrink-0">
                  <ShieldIcon size={26} />
                </div>
                <div>
                  <h3 className="font-heading italic text-2xl md:text-3xl text-white">
                    How Payment Works
                  </h3>
                  <p className="text-xs md:text-sm text-white/80 font-light mt-1 max-w-xl">
                    50% advance to start milestone engineering, 50% upon final client sign-off before domain launch.
                    Pay easily via UPI or IMPS/NEFT, with a written invoice and receipt for every payment.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <span className="px-3.5 py-1.5 rounded-full liquid-glass text-xs text-white/80">
                  50% Advance
                </span>
                <span className="px-3.5 py-1.5 rounded-full liquid-glass text-xs text-white/80">
                  50% at Handover
                </span>
                <span className="px-3.5 py-1.5 rounded-full liquid-glass text-xs text-white/80 text-[#25D366]">
                  No GST added
                </span>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ========================================================
            NOT SURE WHICH PLAN? BAR
           ======================================================== */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16 py-6">
          <Reveal>
            <div className="liquid-glass-strong rounded-[1.5rem] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
              <div>
                <h3 className="font-heading italic text-2xl sm:text-3xl text-white">
                  Not sure which plan fits your business?
                </h3>
                <p className="text-sm text-white/80 font-light mt-1.5">
                  Send us your current site or brief on WhatsApp. We'll suggest the most cost-effective approach.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'm not sure which website plan fits my business. Can we chat?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-full bg-white text-black font-medium text-sm flex items-center gap-2 hover:bg-white/90 transition-all active:scale-95"
                >
                  <WhatsAppIcon size={16} className="text-[#25D366]" />
                  <span>Talk to us on WhatsApp</span>
                </a>

                <a
                  href={getMailtoUrl("Plan Inquiry")}
                  className="px-6 py-3 rounded-full liquid-glass text-white font-medium text-sm flex items-center gap-2 hover:bg-white/10 transition-all"
                >
                  <MailIcon size={16} />
                  <span>Email Brief</span>
                </a>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ========================================================
            PRICING FAQ ACCORDION
           ======================================================== */}
        <section className="max-w-4xl mx-auto px-6 md:px-12 py-20">
          <Reveal>
            <div className="text-center mb-12">
              <h2 className="font-heading italic text-4xl sm:text-5xl text-white">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-white/70 font-light mt-2">
                Everything you need to know about our billing, deliverables, and guarantees
              </p>
            </div>
          </Reveal>

          <div className="space-y-4">
            {siteConfig.faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <Reveal key={index} delay={0.025 * index} duration={0.35}>
                  <div className="liquid-glass rounded-[1.25rem] overflow-hidden border border-white/10 transition-colors">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="font-medium text-base text-white/95">
                        {faq.question}
                      </span>
                      <motion.div
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="h-8 w-8 rounded-full liquid-glass flex items-center justify-center shrink-0 text-white/70"
                      >
                        <PlusIcon size={16} />
                      </motion.div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                        >
                          <div className="px-6 pb-6 text-sm text-white/80 font-light leading-relaxed border-t border-white/5 pt-4">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
