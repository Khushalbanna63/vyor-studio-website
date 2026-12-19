import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl, type PricingPlan } from "../../config";
import { Reveal } from "../Reveal";
import {
  PixelTree,
  PixelLandscape,
  GOLDEN_TREE,
  BLOSSOM_TREE,
  MAPLE_TREE,
  type TreePalette,
} from "./PixelArt";
import "./packageSection.css";

/* ------------------------------------------------------------------
   PACKAGE CONFIG
   Prices, features and copy come from src/config.ts (pricingPlans +
   addOns), so editing a plan there updates this section automatically.
   ------------------------------------------------------------------ */
const PACKAGE_CONFIG = {
  /** Plans shown as cards, left → right, each with its pixel tree */
  cards: [
    { planId: "2d-website", tree: GOLDEN_TREE, seed: 7 },
    { planId: "3d-mix", tree: BLOSSOM_TREE, seed: 21 },
    { planId: "fully-customised", tree: MAPLE_TREE, seed: 5 },
  ] as { planId: string; tree: TreePalette; seed: number }[],
  /** Each card's toggle adds this add-on (matched by title in siteConfig.addOns) */
  toggleAddOnTitle: "Logo & Brand Design",
  toggleShortLabel: "Logo",
  billingLabel: "One-time",
};

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/** Smoothly counts from the previous value to the new one. */
function useCountUp(target: number, duration = 450) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const from = fromRef.current;
    if (reduce || from === target) {
      fromRef.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (target - from) * (1 - Math.pow(1 - t, 3));
      fromRef.current = v;
      setValue(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

const Sparkle: React.FC = () => (
  <svg className="pk-sparkle" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0.8 L7.2 4.8 L11.2 6 L7.2 7.2 L6 11.2 L4.8 7.2 L0.8 6 L4.8 4.8 Z" fill="currentColor" />
  </svg>
);

const CornerDots: React.FC = () => (
  <>
    <span className="pk-dot pk-dot-tl" aria-hidden="true" />
    <span className="pk-dot pk-dot-tr" aria-hidden="true" />
    <span className="pk-dot pk-dot-bl" aria-hidden="true" />
    <span className="pk-dot pk-dot-br" aria-hidden="true" />
  </>
);

const PlanCard: React.FC<{ plan: PricingPlan; tree: TreePalette; seed: number }> = ({ plan, tree, seed }) => {
  const addOn = siteConfig.addOns.find((a) => a.title === PACKAGE_CONFIG.toggleAddOnTitle);
  const [withAddOn, setWithAddOn] = useState(false);
  const total = plan.price + (withAddOn && addOn ? addOn.price : 0);
  const animatedTotal = useCountUp(total);
  const message =
    plan.whatsappMessage +
    (withAddOn && addOn ? ` I'd also like the ${addOn.title} add-on (${inr(addOn.price)}).` : "");

  return (
    <article className="pk-card" aria-label={plan.name}>
      <CornerDots />
      <header>
        <div className="pk-title-row">
          <h3 className="pk-title">{plan.name}</h3>
          {plan.popular && <span className="pk-chip">Most Popular</span>}
        </div>
        <p className="pk-price" aria-live="polite">
          <span className="pk-amount">{inr(animatedTotal)}</span>
          <span>
            {PACKAGE_CONFIG.billingLabel}
            {withAddOn && addOn ? ` + ${PACKAGE_CONFIG.toggleShortLabel}` : ""}
          </span>
        </p>
      </header>

      <hr className="pk-divider" />

      {addOn && (
        <label className="pk-toggle-row">
          <span>
            {addOn.title} <span className="pk-muted">+{inr(addOn.price)}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={withAddOn}
            aria-label={`Add ${addOn.title} to ${plan.name}`}
            className={`pk-switch ${withAddOn ? "is-on" : ""}`}
            onClick={() => setWithAddOn((v) => !v)}
          >
            <span className="pk-switch-knob" />
          </button>
        </label>
      )}

      <hr className="pk-divider" />

      <ul className="pk-features">
        {plan.features.map((f) => (
          <li key={f}>
            <Sparkle />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <hr className="pk-divider" />

      <p className="pk-desc">{plan.subtitle}</p>
      <p className="pk-meta">
        Delivery {plan.delivery} · {plan.gstNote}
      </p>

      <div className="pk-footer">
        <a
          href={getWhatsAppUrl(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="pk-btn"
          aria-label={`${plan.name}: contact us on WhatsApp`}
        >
          Contact Us
        </a>
        <Link to={`/contact?plan=${plan.id}`} className="pk-alt-link">
          No WhatsApp? Send the enquiry form
        </Link>
      </div>
      <PixelTree palette={tree} seed={seed} />
    </article>
  );
};

export const PackageSection: React.FC = () => {
  // The floating navbar is white glass; darken it while this light section is on screen.
  useEffect(() => {
    document.documentElement.classList.add("pk-light-page");
    return () => document.documentElement.classList.remove("pk-light-page");
  }, []);

  const cards = PACKAGE_CONFIG.cards
    .map((c) => ({ ...c, plan: siteConfig.pricingPlans.find((p) => p.id === c.planId) }))
    .filter((c): c is typeof c & { plan: PricingPlan } => Boolean(c.plan));

  return (
    <section className="pk-section" aria-labelledby="pk-heading">
      <div className="pk-inner">
        <Reveal duration={0.5}>
          <p className="pk-tagline">
            <span className="pk-tagline-mark" aria-hidden="true">✧</span>
            {siteConfig.tagline}
          </p>
          <h1 id="pk-heading" className="pk-heading">
            What package fits <em>you?</em>
          </h1>
          <p className="pk-lede">
            One-time project pricing in INR. No retainers, no hidden charges, and no GST added on top.
          </p>
        </Reveal>

        <div className="pk-tray">
          {cards.map((c, i) => (
            <Reveal key={c.planId} delay={0.1 * (i + 1)} duration={0.5} className="pk-cell">
              <PlanCard plan={c.plan} tree={c.tree} seed={c.seed} />
            </Reveal>
          ))}
        </div>

        {/* ---------------- Unique Request banner ---------------- */}
        <Reveal delay={0.1 * (cards.length + 1)} duration={0.5}>
          <div className="pk-banner">
            <div className="pk-banner-copy">
              <h2 className="pk-banner-title">Unique Request</h2>
              <p className="pk-desc">
                Are you looking for something custom?
                <br />
                Don't hesitate to contact us, and we'll help brainstorm your product to success.
              </p>
              <a
                href={getWhatsAppUrl(
                  `Hi ${siteConfig.brandName}, I have a unique website request and would like to brainstorm it with you.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="pk-btn"
              >
                Contact Us
              </a>
            </div>
            <PixelLandscape />
          </div>
        </Reveal>
      </div>
    </section>
  );
};
