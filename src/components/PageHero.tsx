import React from "react";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

/**
 * Colour moods for inner-page heroes. All share the home hero's palette
 * (warm sunlight + orange bloom + moss green) with a different lead colour.
 */
export type HeroTone = "sunrise" | "bloom" | "moss" | "gold" | "dusk" | "calm";

type Palette = { sun: string; bloom: string; moss: string; accent: string; ray: string; intensity: number };

const PALETTES: Record<HeroTone, Palette> = {
  // amber sun, coral bloom, moss
  sunrise: { sun: "255,196,110", bloom: "255,112,56", moss: "112,150,64", accent: "252,196,108", ray: "255,222,170", intensity: 1 },
  // the home flower: vivid orange-red with a rose edge
  bloom: { sun: "255,184,96", bloom: "255,86,40", moss: "236,92,110", accent: "255,140,90", ray: "255,210,160", intensity: 1 },
  // mossy green lead, warm sun kept
  moss: { sun: "255,204,128", bloom: "120,170,72", moss: "40,140,110", accent: "170,214,120", ray: "236,236,180", intensity: 1 },
  // honey gold
  gold: { sun: "255,214,120", bloom: "240,160,50", moss: "150,140,60", accent: "255,208,120", ray: "255,230,170", intensity: 1 },
  // sunset: amber into rose and violet
  dusk: { sun: "255,176,100", bloom: "232,84,120", moss: "120,82,190", accent: "255,160,150", ray: "255,200,190", intensity: 1 },
  // quiet version for legal pages
  calm: { sun: "255,206,140", bloom: "220,130,70", moss: "110,130,70", accent: "240,200,140", ray: "255,226,180", intensity: 0.6 },
};

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

interface PageHeroProps {
  label: string;
  heading: string;
  subtitle?: string;
  children?: React.ReactNode;
  align?: "center" | "start";
  tone?: HeroTone;
}

export const PageHero: React.FC<PageHeroProps> = ({
  label,
  heading,
  subtitle,
  children,
  align = "center",
  tone = "sunrise",
}) => {
  const isStart = align === "start";
  const p = PALETTES[tone];
  const k = p.intensity;

  return (
    <section className="page-hero relative isolate overflow-clip min-h-[68vh] md:min-h-[74vh] flex items-center pt-36 pb-20 md:pt-44 md:pb-28 px-6 md:px-12">
      {/* ---------- Colour field (pure CSS, GPU-friendly) ---------- */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        {/* warm base */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, #1f160e 0%, #17110c 55%, #120e0a 100%)" }}
        />

        {/* sun: upper right, same place as the home hero sunbeam */}
        <div
          className="ph-drift-a absolute -top-[30%] -right-[15%] w-[85vw] h-[85vw] max-w-[1100px] max-h-[1100px] rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(${p.sun},${0.62 * k}) 0%, rgba(${p.sun},${0.26 * k}) 28%, rgba(${p.bloom},${0.08 * k}) 50%, transparent 70%)`,
          }}
        />

        {/* bloom colour: left of centre */}
        <div
          className="ph-drift-b absolute top-[8%] -left-[18%] w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(${p.bloom},${0.52 * k}) 0%, rgba(${p.bloom},${0.18 * k}) 35%, transparent 68%)`,
          }}
        />

        {/* moss / secondary: lower right */}
        <div
          className="ph-drift-c absolute -bottom-[20%] right-[5%] w-[65vw] h-[65vw] max-w-[850px] max-h-[850px] rounded-full"
          style={{
            background: `radial-gradient(circle, rgba(${p.moss},${0.5 * k}) 0%, rgba(${p.moss},${0.16 * k}) 38%, transparent 68%)`,
          }}
        />

        {/* sun rays */}
        <div
          className="ph-rays absolute -top-[40%] -right-[30%] w-[160%] h-[180%]"
          style={{
            background: `repeating-conic-gradient(from 190deg at 82% 18%, rgba(${p.ray},${0.09 * k}) 0deg 2deg, transparent 2deg 7deg, rgba(${p.ray},${0.05 * k}) 7deg 8.5deg, transparent 8.5deg 14deg)`,
            WebkitMaskImage: "radial-gradient(ellipse 60% 60% at 82% 18%, #000 0%, rgba(0,0,0,0.45) 45%, transparent 75%)",
            maskImage: "radial-gradient(ellipse 60% 60% at 82% 18%, #000 0%, rgba(0,0,0,0.45) 45%, transparent 75%)",
          }}
        />

        {/* glowing horizon arc near the bottom */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -bottom-[22%] w-[150%] h-[40%] rounded-[100%]"
          style={{
            borderTop: `1px solid rgba(${p.accent},${0.35 * k})`,
            background: `radial-gradient(ellipse 50% 40% at 50% 0%, rgba(${p.accent},${0.16 * k}) 0%, transparent 70%)`,
            boxShadow: `0 -18px 60px -20px rgba(${p.accent},${0.45 * k})`,
          }}
        />

        {/* film grain for a premium, photographic texture */}
        <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />

        {/* readability + seamless blend into the page below */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 50%, rgba(18,14,10,0.35) 0%, transparent 70%), linear-gradient(180deg, rgba(18,14,10,0.1) 0%, rgba(18,14,10,0) 45%, rgba(18,14,10,0.55) 90%, #120e0a 100%)",
          }}
        />
      </div>

      {/* ---------- Content ---------- */}
      <div className={`relative w-full max-w-4xl mx-auto flex flex-col ${isStart ? "items-start text-left" : "items-center text-center"}`}>
        {/* Label (matches the home hero badge) */}
        <Reveal delay={0.03} duration={0.35}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full liquid-glass-strong border border-white/20 text-xs md:text-sm text-white/95 mb-6 font-mono tracking-wide shadow-2xl">
            <span className="font-bold" style={{ color: `rgb(${p.accent})` }}>//</span>
            <span>{label.replace(/^\/\/\s*/, "")}</span>
          </div>
        </Reveal>

        {/* Heading */}
        <div className="w-full drop-shadow-[0_4px_28px_rgba(0,0,0,0.65)]">
          <BlurText
            text={heading}
            as="h1"
            delayOffset={0.06}
            justify={isStart ? "start" : "center"}
            className="font-heading italic text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-[-3px] leading-[0.9] text-white"
          />
        </div>

        {/* Accent divider */}
        <Reveal delay={0.12} duration={0.4}>
          <div className={`mt-6 flex items-center gap-3 ${isStart ? "" : "justify-center"}`}>
            <span className="h-px w-12" style={{ background: `linear-gradient(90deg, transparent, rgba(${p.accent},0.9))` }} />
            <span className="text-xs" style={{ color: `rgb(${p.accent})` }}>✦</span>
            <span className="h-px w-12" style={{ background: `linear-gradient(90deg, rgba(${p.accent},0.9), transparent)` }} />
          </div>
        </Reveal>

        {/* Subtitle */}
        {subtitle && (
          <Reveal delay={0.15} duration={0.4} className="w-full">
            <p className={`mt-5 text-white/90 font-light text-base md:text-lg max-w-2xl leading-relaxed drop-shadow-md ${isStart ? "" : "mx-auto"}`}>
              {subtitle}
            </p>
          </Reveal>
        )}

        {children && (
          <Reveal delay={0.22} duration={0.4} className="mt-8 w-full">
            {children}
          </Reveal>
        )}
      </div>
    </section>
  );
};
