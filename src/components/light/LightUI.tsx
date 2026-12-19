import React, { useEffect } from "react";
import { Reveal } from "../Reveal";
import { PixelLandscape } from "../pricing/PixelArt";
import "../pricing/packageSection.css";
import "./lightUI.css";

/* Shared building blocks for the light pages (Services, Work, Process, About). */

/** Page wrapper: light background + darkens the floating navbar glass while mounted. */
export const LightPage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    document.documentElement.classList.add("pk-light-page");
    return () => document.documentElement.classList.remove("pk-light-page");
  }, []);
  return <div className="lu-page">{children}</div>;
};

/** Page hero: eyebrow pill, serif heading with one italic word, muted lede. */
export const LightHero: React.FC<{
  label: string;
  heading: string;
  italic: string;
  after?: string;
  subtitle?: string;
}> = ({ label, heading, italic, after = "", subtitle }) => (
  <header className="lu-hero">
    <Reveal duration={0.5}>
      <p className="lu-eyebrow">
        <span className="lu-eyebrow-mark" aria-hidden="true">✧</span>
        {label}
      </p>
      <h1 className="lu-h1">
        {heading} <em>{italic}</em>
        {after}
      </h1>
      {subtitle && <p className="lu-lede">{subtitle}</p>}
    </Reveal>
  </header>
);

export const CornerDots: React.FC = () => (
  <>
    <span className="lu-dot lu-dot-tl" aria-hidden="true" />
    <span className="lu-dot lu-dot-tr" aria-hidden="true" />
    <span className="lu-dot lu-dot-bl" aria-hidden="true" />
    <span className="lu-dot lu-dot-br" aria-hidden="true" />
  </>
);

export const Sparkle: React.FC = () => (
  <svg className="lu-sparkle" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0.8 L7.2 4.8 L11.2 6 L7.2 7.2 L6 11.2 L4.8 7.2 L0.8 6 L4.8 4.8 Z" fill="currentColor" />
  </svg>
);

/** Dark ink call-to-action block with the pixel landscape in the corner. */
export const DarkCTA: React.FC<{
  kicker?: string;
  title: React.ReactNode;
  text?: string;
  children: React.ReactNode;
  delay?: number;
}> = ({ kicker, title, text, children, delay = 0.1 }) => (
  <Reveal delay={delay} duration={0.5}>
    <div className="lu-dark lu-cta">
      <div className="lu-cta-copy">
        {kicker && <span className="lu-kicker">{kicker}</span>}
        <h2 className="lu-h2">{title}</h2>
        {text && <p className="lu-text">{text}</p>}
        <div className="lu-cta-actions">{children}</div>
      </div>
      <PixelLandscape />
    </div>
  </Reveal>
);
