import React, { useState } from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl, formatINR } from "../config";
import { FadingVideo } from "../components/FadingVideo";
import { BlurText } from "../components/BlurText";
import { Reveal } from "../components/Reveal";
import { SEO } from "../components/SEO";
import { CodeStreamBackdrop } from "../components/CodeStreamBackdrop";
import {
  ArrowUpRight,
  Play,
  ClockIcon,
  ImageIcon,
  MovieIcon,
  LightbulbIcon,
  StarIcon,
  PlusIcon,
  CheckIcon,
  WhatsAppIcon,
} from "../components/Icons";

export const Home: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredDemos = siteConfig.demos.slice(0, 3);
  const featuredTestimonials = siteConfig.testimonials.slice(0, 2);
  const homeFaqs = siteConfig.faqs.slice(0, 5);

  // Photorealistic cinematic 3D macro video with blooming flowers and real butterflies
  const heroVideo = siteConfig.media.heroVideo;

  return (
    <div className="bg-transparent text-white selection:bg-white/25">
      <SEO
        title={`${siteConfig.brandName} | 2D & 3D Website Design in ${siteConfig.city}, India | From ₹5,999`}
        description={`A ${siteConfig.city} web studio crafting fast, beautiful, conversion-focused websites, from clean 2D designs to immersive 3D experiences. Transparent pricing and support on WhatsApp.`}
      />

      {/* ========================================================
          1. HERO SECTION (100% Realistic, Natural Sunlight, Blooms Once)
         ======================================================== */}
      <section className="relative isolate min-h-screen w-full overflow-clip bg-transparent flex flex-col justify-between">
        {/* Hero flower: blooms ONCE per visit, then holds the fully bloomed frame
            (returning to Home in the same visit shows it already in bloom). */}
        <FadingVideo
          src={heroVideo}
          playOnce
          sessionKey="vyor_hero_bloom_v2"
          priority
          className="absolute inset-0 w-full h-full object-cover z-0"
          style={{
            filter: "brightness(1.3) contrast(1.05) saturate(1.15)",
            transform: "translateZ(0)",
            willChange: "transform",
          }}
        />

        {/* Sunbeam from the upper right falling across the scene */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              "radial-gradient(ellipse 55% 60% at 88% 0%, rgba(255, 228, 170, 0.35) 0%, rgba(255, 196, 120, 0.12) 45%, transparent 75%), linear-gradient(200deg, rgba(255, 220, 160, 0.14) 0%, transparent 45%)",
          }}
        />

        {/* Natural Sunlit Atmosphere (Soft ambient sun fill, completely realistic) */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 35%, rgba(255, 220, 140, 0.14) 0%, rgba(255, 170, 70, 0.05) 50%, rgba(18,14,10,0.18) 100%)",
          }}
        />

        {/* Clean readability bottom fade for text & trust bar */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              "linear-gradient(180deg, rgba(18,14,10,0.15) 0%, rgba(18,14,10,0) 40%, rgba(18,14,10,0.55) 88%, rgba(18,14,10,0.9) 100%)",
          }}
        />

        {/* Main Centered Content */}
        <div className="relative z-10 flex flex-col items-center justify-center flex-1 pt-28 md:pt-36 lg:pt-40 pb-6 px-4 text-center max-w-5xl mx-auto">
          {/* Badge */}
          <Reveal delay={0.03} duration={0.35}>
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full liquid-glass-strong text-xs md:text-sm text-white/95 shadow-2xl mb-4 sm:mb-6 border border-white/20">
              <span className="bg-white text-black font-semibold text-[10px] uppercase px-2 py-0.5 rounded-full tracking-wider shadow-sm">
                New
              </span>
              <span>Websites from ₹5,999 · Now booking Q{Math.floor(new Date().getMonth() / 3) + 1} {new Date().getFullYear()}</span>
            </div>
          </Reveal>

          {/* Headline with BlurText */}
          <div className="max-w-4xl mx-auto drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
            <BlurText
              text="Your brand, in a new dimension."
              as="h1"
              delayOffset={0.06}
              className="font-heading italic text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[0.95] md:leading-[0.92] tracking-[-2px] md:tracking-[-3px] text-white"
            />
          </div>

          {/* Subtext */}
          <Reveal delay={0.15} duration={0.4}>
            <p className="mt-6 text-sm md:text-base max-w-2xl font-light leading-relaxed text-white/90 mx-auto drop-shadow-md">
              Premium 2D and immersive 3D websites for ambitious Indian brands. Designed in{" "}
              {siteConfig.city}, engineered to load fast on every phone, and built with one purpose:
              turning visitors into customers.
            </p>
          </Reveal>

          {/* CTAs */}
          <Reveal delay={0.22} duration={0.4}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
              <Link
                to="/contact"
                className="group bg-white text-black px-7 py-3 rounded-full text-sm md:text-base font-medium flex items-center gap-2 hover:bg-white/90 transition-all active:scale-95 shadow-[0_8px_30px_rgba(0,0,0,0.4)]"
              >
                <span>Get a Free Quote</span>
                <ArrowUpRight
                  size={18}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm md:text-base font-medium text-white/90 hover:text-white transition-colors group"
              >
                <div className="h-7 w-7 rounded-full liquid-glass flex items-center justify-center text-white group-hover:scale-110 transition-transform border border-white/20">
                  <Play size={10} className="translate-x-0.5" />
                </div>
                <span>See Pricing</span>
              </Link>
            </div>
          </Reveal>

          {/* Stat Cards */}
          <Reveal delay={0.28} duration={0.4}>
            <div className="mt-8 sm:mt-10 hidden sm:flex items-center justify-center gap-5">
              {/* Stat 1 */}
              <div className="liquid-glass p-5 w-[220px] rounded-[1.25rem] text-left shadow-2xl border border-white/15">
                <div className="flex items-center justify-between text-white/70">
                  <ClockIcon size={18} />
                  <span className="text-[11px] uppercase tracking-wider text-white/50">Speed</span>
                </div>
                <div className="text-4xl font-heading italic tracking-[-1px] leading-none mt-4 text-gold">
                  1-4 Weeks
                </div>
                <div className="text-xs text-white/75 mt-1 font-light">
                  Typical launch time
                </div>
              </div>

              {/* Stat 2 */}
              <div className="liquid-glass p-5 w-[220px] rounded-[1.25rem] text-left shadow-2xl border border-white/15">
                <div className="flex items-center justify-between text-white/70">
                  <CheckIcon size={18} />
                  <span className="text-[11px] uppercase tracking-wider text-white/50">Trust</span>
                </div>
                <div className="text-4xl font-heading italic tracking-[-1px] leading-none mt-4 text-gold">
                  50%
                </div>
                <div className="text-xs text-white/75 mt-1 font-light">
                  Balance due only when you approve the site
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Bottom Tagline Bar */}
        <Reveal delay={0.34} duration={0.4} className="relative z-10 w-full pt-4 pb-8 sm:pb-10 px-4">
          <div className="max-w-3xl mx-auto flex items-center justify-center gap-3 sm:gap-4 py-3.5 px-6 sm:px-8 rounded-full liquid-glass-bright border border-white/25 shadow-2xl text-center">
            <span className="text-amber-300 text-xs sm:text-sm">✦</span>
            <span className="font-heading italic text-lg sm:text-xl md:text-2xl text-white tracking-wide">
              {siteConfig.tagline}
            </span>
            <span className="text-amber-300 text-xs sm:text-sm">✦</span>
          </div>
        </Reveal>
      </section>

      {/* ========================================================
          2. CAPABILITIES SECTION (Studio craft, end to end)
         ======================================================== */}
      <section className="min-h-screen relative overflow-hidden bg-transparent flex flex-col justify-center py-20 md:py-28">
        {/* Endless live-code backdrop (generic snippets only, nothing site-specific) */}
        <CodeStreamBackdrop className="absolute inset-0 z-0" />

        {/* Ambient Natural Sunlight / Luminous Warm Studio Atmosphere */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 35%, rgba(255, 235, 200, 0.18) 0%, rgba(255, 185, 110, 0.08) 45%, rgba(18,14,10,0.3) 85%)",
          }}
        />

        {/* Soft edge fade for seamless transitions */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background:
              "linear-gradient(180deg, rgba(18,14,10,0.9) 0%, rgba(18,14,10,0.05) 22%, rgba(18,14,10,0.05) 75%, rgba(18,14,10,0.9) 100%)",
          }}
        />

        {/* Soft luminous ambient bloom behind the cards */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/3 w-[95%] h-[520px] pointer-events-none z-[1]"
          style={{ background: "radial-gradient(ellipse at center, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 40%, transparent 70%)" }}
        />

        <div className="relative z-10 px-6 sm:px-8 md:px-16 lg:px-20 max-w-7xl mx-auto w-full flex flex-col justify-between">
          <div>
            <Reveal duration={0.35}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-bright text-xs text-white/95 font-mono mb-4 border border-white/25 shadow-lg">
                <span className="text-amber-300 font-bold">//</span>
                <span>What We Build</span>
              </div>
            </Reveal>

            <Reveal delay={0.06} duration={0.4}>
              <h2 className="font-heading italic text-5xl sm:text-6xl md:text-7xl lg:text-[6rem] leading-[0.9] tracking-[-3px] text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.85)]">
                Studio craft,
                <br />
                end to end
              </h2>
            </Reveal>
          </div>

          {/* Grid of 3 Luminous Glass Cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Design */}
            <Reveal delay={0.1} duration={0.4} className="h-full">
              <div className="liquid-glass-bright rounded-[1.25rem] p-7 min-h-[380px] flex flex-col justify-between hover:bg-white/[0.12] transition-all group border border-white/20 hover:border-white/40 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-[0.75rem] flex items-center justify-center text-white bg-white/15 border border-white/30 shadow-[0_4px_20px_rgba(255,255,255,0.15)] group-hover:scale-105 group-hover:bg-white/20 transition-all">
                    <ImageIcon size={22} />
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end max-w-[65%]">
                    {["2D Design", "Brand Systems", "UI/UX", "Motion"].map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium tracking-wide shadow-sm hover:bg-white/20 transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-12">
                  <h3 className="font-heading italic text-3xl md:text-4xl tracking-[-1px] text-white drop-shadow-[0_2px_14px_rgba(255,255,255,0.25)]">
                    Design
                  </h3>
                  <p className="mt-3 text-sm text-white/95 font-light leading-relaxed max-w-[32ch] drop-shadow-sm">
                    Clean, modern interfaces and brand-consistent pages designed to convert visitors
                    into customers.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Card 2: 3D Development */}
            <Reveal delay={0.16} duration={0.4} className="h-full">
              <div className="liquid-glass-bright rounded-[1.25rem] p-7 min-h-[380px] flex flex-col justify-between hover:bg-white/[0.12] transition-all group border border-white/20 hover:border-white/40 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-[0.75rem] flex items-center justify-center text-white bg-white/15 border border-white/30 shadow-[0_4px_20px_rgba(255,255,255,0.15)] group-hover:scale-105 group-hover:bg-white/20 transition-all">
                    <MovieIcon size={22} />
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end max-w-[65%]">
                    {["Three.js", "WebGL", "React", "Fast Loading"].map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium tracking-wide shadow-sm hover:bg-white/20 transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-12">
                  <h3 className="font-heading italic text-3xl md:text-4xl tracking-[-1px] text-white drop-shadow-[0_2px_14px_rgba(255,255,255,0.25)]">
                    3D Development
                  </h3>
                  <p className="mt-3 text-sm text-white/95 font-light leading-relaxed max-w-[32ch] drop-shadow-sm">
                    Interactive 3D scenes and product viewers, optimised to load quickly even on
                    Indian mobile networks.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Card 3: Launch & Growth */}
            <Reveal delay={0.22} duration={0.4} className="h-full">
              <div className="liquid-glass-bright rounded-[1.25rem] p-7 min-h-[380px] flex flex-col justify-between hover:bg-white/[0.12] transition-all group border border-white/20 hover:border-white/40 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-[0.75rem] flex items-center justify-center text-white bg-white/15 border border-white/30 shadow-[0_4px_20px_rgba(255,255,255,0.15)] group-hover:scale-105 group-hover:bg-white/20 transition-all">
                    <LightbulbIcon size={22} />
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end max-w-[65%]">
                    {["SEO", "Analytics", "WhatsApp Leads", "Support"].map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium tracking-wide shadow-sm hover:bg-white/20 transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-12">
                  <h3 className="font-heading italic text-3xl md:text-4xl tracking-[-1px] text-white drop-shadow-[0_2px_14px_rgba(255,255,255,0.25)]">
                    Launch & Growth
                  </h3>
                  <p className="mt-3 text-sm text-white/95 font-light leading-relaxed max-w-[32ch] drop-shadow-sm">
                    We launch, connect enquiries to WhatsApp and email, and keep improving so the
                    site keeps bringing customers.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ========================================================
          2b. FEATURED WORK
         ======================================================== */}
      <section className="relative px-6 sm:px-8 md:px-16 py-24 md:py-28 bg-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <Reveal duration={0.35}>
                <span className="text-xs uppercase font-mono tracking-widest text-white/60">// Live 3D demos</span>
              </Reveal>
              <Reveal delay={0.06} duration={0.4}>
                <h2 className="font-heading italic text-4xl sm:text-5xl md:text-6xl tracking-[-2px] text-white mt-2">
                  Don't imagine it. Try it.
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.1} duration={0.4}>
              <Link
                to="/work"
                className="group inline-flex items-center gap-2 text-sm font-medium text-white/85 hover:text-white"
              >
                <span>All demos & work</span>
                <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredDemos.map((demo, i) => (
              <Reveal key={demo.slug} delay={0.05 * i} duration={0.4} className="h-full">
                <Link
                  to={`/demo/${demo.slug}`}
                  className="block h-full liquid-glass rounded-[1.5rem] border border-white/10 hover:border-white/25 transition-all overflow-hidden group"
                >
                  <div className={`aspect-[16/10] bg-gradient-to-br ${demo.gradient} relative p-5 flex flex-col justify-between overflow-hidden`}>
                    {demo.image && (
                      <img
                        src={demo.image}
                        alt={`${demo.title} live demo preview`}
                        width={1280}
                        height={720}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/30" />
                    <div
                      className="absolute -right-16 -bottom-20 h-64 w-64 rounded-full opacity-30 group-hover:opacity-60 transition-opacity mix-blend-screen"
                      style={{ background: `radial-gradient(circle, ${demo.accent} 0%, transparent 65%)` }}
                    />
                    <div className="relative flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full liquid-glass text-white/90">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#25D366] animate-pulse" />
                        Live 3D
                      </span>
                      <span className="text-white/90 px-2 py-0.5 rounded-full bg-black/45">{demo.industry}</span>
                    </div>
                    <div className="relative font-heading italic text-3xl text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">{demo.title}</div>
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-white/70 font-light leading-relaxed line-clamp-3">{demo.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm text-white group-hover:gap-2.5 transition-all">
                      Open live demo <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          2c. HOW IT WORKS (condensed process)
         ======================================================== */}
      <section className="relative px-6 sm:px-8 md:px-16 py-24 md:py-28 border-t border-white/10 bg-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Reveal duration={0.35}>
              <span className="text-xs uppercase font-mono tracking-widest text-white/60">// How it works</span>
            </Reveal>
            <Reveal delay={0.06} duration={0.4}>
              <h2 className="font-heading italic text-4xl sm:text-5xl md:text-6xl tracking-[-2px] text-white mt-2">
                From first hello to launch day
              </h2>
            </Reveal>
            <Reveal delay={0.1} duration={0.4}>
              <p className="mt-4 text-white/75 font-light">
                A clear five-step process with 50% advance, 50% at handover, and staging links at every stage.
              </p>
            </Reveal>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {siteConfig.processSteps.map((step, i) => (
              <Reveal key={step.step} delay={0.04 * i} duration={0.4} className="h-full">
                <li className="h-full liquid-glass rounded-[1.25rem] p-6 border border-white/10 list-none">
                  <div className="flex items-center justify-between">
                    <span className="font-heading italic text-3xl text-gold">{step.step}</span>
                    <span className="text-[11px] text-white/60 font-mono">{step.duration}</span>
                  </div>
                  <h3 className="mt-5 text-base font-medium text-white">{step.title}</h3>
                  <p className="mt-2 text-[13px] text-white/75 font-light leading-relaxed">{step.summary}</p>
                </li>
              </Reveal>
            ))}
          </ol>

          <Reveal delay={0.2} duration={0.4}>
            <div className="mt-10 text-center">
              <Link to="/process" className="group inline-flex items-center gap-2 text-sm font-medium text-white/85 hover:text-white">
                <span>See the full process & deliverables</span>
                <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ========================================================
          3. PRICING TEASER SECTION
         ======================================================== */}
      <section className="relative px-6 sm:px-8 md:px-16 py-28 border-t border-white/10 bg-gradient-to-b from-transparent via-amber-100/[0.03] to-transparent overflow-hidden">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          <Reveal duration={0.35}>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full liquid-glass text-xs font-mono text-white/80 mb-4 border border-white/15">
              <span>//</span>
              <span>Transparent INR Pricing</span>
            </div>
          </Reveal>

          <Reveal delay={0.06} duration={0.4}>
            <h2 className="font-heading italic text-4xl sm:text-5xl md:text-6xl tracking-[-2px] text-white">
              Honest pricing. Zero surprises.
            </h2>
          </Reveal>

          <Reveal delay={0.12} duration={0.4}>
            <p className="mt-4 text-white/80 font-light text-base max-w-xl mx-auto">
              One-time investment in INR, no hidden charges. Pick the package that aligns with your
              current milestone.
            </p>
          </Reveal>

          {/* Three Compact Price Chips */}
          <Reveal delay={0.18} duration={0.4}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              {siteConfig.pricingPlans.map((plan) => (
                <Link
                  to={`/contact?plan=${plan.id}`}
                  aria-label={`Get a quote for the ${plan.name} plan, ${formatINR(plan.price)}`}
                  key={plan.id}
                  className={`px-6 py-4 rounded-[1.25rem] flex items-center gap-4 text-left transition-all ${
                    plan.popular
                      ? "liquid-glass-strong border border-white/30 scale-105 shadow-2xl"
                      : "liquid-glass border border-white/15 hover:border-white/30"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-wider text-white/70">
                        {plan.name}
                      </span>
                      {plan.popular && (
                        <span className="text-[10px] bg-white text-black font-semibold px-2 py-0.5 rounded-full">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="font-heading italic text-3xl text-gold mt-1">
                      {formatINR(plan.price)}
                    </div>
                  </div>
                  <div className="h-8 w-px bg-white/10" />
                  <div className="text-xs text-white/60 font-light">
                    <div>{plan.delivery}</div>
                    <div>final price</div>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>

          {/* View All Plans Link */}
          <Reveal delay={0.24} duration={0.4}>
            <div className="mt-10">
              <Link
                to="/pricing"
                className="group inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-black font-medium text-sm hover:bg-white/90 transition-all active:scale-95 shadow-xl"
              >
                <span>View all plans & full comparison</span>
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
      {/* ========================================================
          4. TESTIMONIALS (real reviews only) / FOUNDING CLIENTS
          Shows client reviews once src/config.ts has real ones;
          until then, an honest "founding clients" promise section.
         ======================================================== */}
      {featuredTestimonials.length > 0 ? (
        <section className="px-6 sm:px-8 md:px-16 py-24 md:py-28 border-t border-white/10 bg-transparent">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <Reveal duration={0.35}>
                <span className="text-xs uppercase font-mono tracking-widest text-white/60">// Client voices</span>
              </Reveal>
              <Reveal delay={0.06} duration={0.4}>
                <h2 className="font-heading italic text-4xl sm:text-5xl md:text-6xl tracking-[-2px] text-white mt-2">
                  In their words
                </h2>
              </Reveal>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredTestimonials.map((t, i) => (
                <Reveal key={t.name} delay={0.05 * i} duration={0.4} className="h-full">
                  <figure className="h-full liquid-glass rounded-[1.5rem] p-8 border border-white/10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1 text-amber-400 mb-4" aria-label={`${t.rating} out of 5 stars`}>
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <StarIcon key={idx} size={15} />
                        ))}
                      </div>
                      <blockquote className="text-base text-white/90 font-light leading-relaxed italic">"{t.comment}"</blockquote>
                    </div>
                    <figcaption className="mt-6 pt-5 border-t border-white/10">
                      <div className="font-medium text-sm text-white">{t.name}</div>
                      <div className="text-xs text-white/60 font-light">
                        {t.role}, {t.company} ({t.city})
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.15} duration={0.4}>
              <div className="mt-8 text-center">
                <Link to="/about" className="group inline-flex items-center gap-2 text-sm font-medium text-white/85 hover:text-white">
                  <span>More about the studio</span>
                  <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      ) : (
        <section className="relative px-6 sm:px-8 md:px-16 py-24 md:py-28 border-t border-white/10 bg-transparent overflow-hidden">
          {/* soft warm glow behind the promise cards */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[420px] rounded-full pointer-events-none"
            style={{ background: "radial-gradient(ellipse, rgba(246,200,119,0.10) 0%, transparent 70%)" }}
          />
          <div className="relative max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <Reveal duration={0.35}>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass-strong border border-white/20 text-xs font-mono text-white/95">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#25D366] animate-pulse" />
                  Now accepting founding clients
                </span>
              </Reveal>
              <Reveal delay={0.06} duration={0.4}>
                <h2 className="font-heading italic text-4xl sm:text-5xl md:text-6xl tracking-[-2px] text-white mt-5">
                  Be one of our first stories.
                </h2>
              </Reveal>
              <Reveal delay={0.1} duration={0.4}>
                <p className="mt-4 text-white/80 font-light leading-relaxed">
                  We are a new studio, and we are choosing our first clients with care. You get the founders on
                  every detail, and we earn our reviews the honest way: by building something you are proud to show.
                </p>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: <StarIcon size={20} />, title: "Founder-led, always", desc: "You talk directly to the people designing and building your site. No account managers, no hand-offs." },
                { icon: <CheckIcon size={20} />, title: "A fixed price, in writing", desc: "One clear quote before we start. What you approve is exactly what you pay." },
                { icon: <ClockIcon size={20} />, title: "Half paid at the end", desc: "50% to begin, the other 50% only after you have seen and approved your finished site." },
                { icon: <MovieIcon size={20} />, title: "Proof you can try", desc: "Judge our craft with your own hands: open our live 3D demos before you hire us." },
              ].map((item, i) => (
                <Reveal key={item.title} delay={0.05 * i} duration={0.4} className="h-full">
                  <div className="h-full liquid-glass rounded-[1.25rem] p-6 border border-white/10 hover:border-white/25 transition-colors">
                    <div className="h-11 w-11 rounded-[0.8rem] flex items-center justify-center bg-amber-200/10 border border-amber-200/25 text-amber-200">
                      {item.icon}
                    </div>
                    <h3 className="mt-5 font-heading italic text-2xl text-white">{item.title}</h3>
                    <p className="mt-2 text-[13px] text-white/75 font-light leading-relaxed">{item.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.2} duration={0.4}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/work"
                  className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black text-sm font-medium hover:bg-white/90 transition-all active:scale-95 shadow-xl"
                >
                  <span>Try the live demos</span>
                  <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link to="/about" className="text-sm font-medium text-white/85 hover:text-white underline underline-offset-4 decoration-white/30">
                  Meet the studio
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ========================================================
          5. FAQ
         ======================================================== */}
      <section className="px-6 sm:px-8 md:px-16 py-24 md:py-28 border-t border-white/10 bg-transparent">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Reveal duration={0.35}>
              <span className="text-xs uppercase font-mono tracking-widest text-white/60">// FAQ</span>
            </Reveal>
            <Reveal delay={0.06} duration={0.4}>
              <h2 className="font-heading italic text-4xl sm:text-5xl tracking-[-2px] text-white mt-2">
                Questions, answered
              </h2>
            </Reveal>
          </div>
          <div className="space-y-3">
            {homeFaqs.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.question} className="liquid-glass rounded-2xl border border-white/10">
                  <h3>
                    <button
                      type="button"
                      id={`home-faq-q-${i}`}
                      aria-expanded={open}
                      aria-controls={`home-faq-a-${i}`}
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="w-full flex items-center justify-between gap-4 text-left px-6 py-5 text-sm md:text-base font-medium text-white"
                    >
                      <span>{faq.question}</span>
                      <PlusIcon size={16} className={`shrink-0 transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
                    </button>
                  </h3>
                  <div
                    id={`home-faq-a-${i}`}
                    role="region"
                    aria-labelledby={`home-faq-q-${i}`}
                    hidden={!open}
                    className="px-6 pb-5 text-sm text-white/75 font-light leading-relaxed"
                  >
                    {faq.answer}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-center text-sm text-white/60 font-light">
            More answers on the <Link to="/pricing" className="underline underline-offset-2 hover:text-white">pricing page</Link>.
          </p>
        </div>
      </section>

      {/* ========================================================
          6. FINAL CTA
         ======================================================== */}
      <section className="px-6 sm:px-8 md:px-16 pb-28 pt-4 bg-transparent">
        <Reveal duration={0.4}>
          <div className="max-w-5xl mx-auto liquid-glass-strong rounded-[2rem] p-10 md:p-14 border border-white/20 text-center">
            <h2 className="font-heading italic text-4xl sm:text-5xl md:text-6xl tracking-[-2px] text-white">
              Let's build something unforgettable.
            </h2>
            <p className="mt-4 text-white/80 font-light max-w-xl mx-auto">
              Share a few details and get a clear quote, timeline and next steps, usually within 24 hours.
            </p>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/70">
              {["No hidden charges", "Fixed price", "50% advance, 50% at handover"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckIcon size={14} className="text-[#25D366]" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/contact"
                className="group px-7 py-3.5 rounded-full bg-white text-black font-medium text-sm flex items-center gap-2 hover:bg-white/90 transition-all active:scale-95 shadow-xl"
              >
                <span>Get a Free Quote</span>
                <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <a
                href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'd like a website quote.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 rounded-full liquid-glass text-white font-medium text-sm flex items-center gap-2 hover:bg-white/10 transition-all border border-white/20"
              >
                <WhatsAppIcon size={16} className="text-[#25D366]" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
