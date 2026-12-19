import React, { useState } from "react";
import { Link } from "react-router-dom";
import { siteConfig } from "../config";
import { SEO } from "../components/SEO";
import type { SceneStatus } from "./useThreeScene";

interface DemoShellProps {
  title: string;
  description: string;
  pathname: string;
  planId?: string;
  children: React.ReactNode;
  /** Page background + text theme for the demo brand */
  className?: string;
}

/** Wraps each 3D demo: studio bar on top (back to Work + CTA), the brand demo below. */
export const DemoShell: React.FC<DemoShellProps> = ({
  title,
  description,
  pathname,
  planId = "3d-mix",
  children,
  className = "bg-black text-white",
}) => (
  <div className={`min-h-screen ${className}`}>
    <SEO title={`${title} | 3D Website Demo by ${siteConfig.brandName}`} description={description} pathname={pathname} />

    <div className="sticky top-0 z-50 bg-black/85 backdrop-blur-md border-b border-white/10 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-3 text-xs sm:text-sm">
        <Link to="/work" className="flex items-center gap-1.5 text-white/80 hover:text-white shrink-0">
          <span aria-hidden="true">←</span>
          <span>Back<span className="hidden sm:inline"> to Work</span></span>
        </Link>
        <span className="truncate text-white/55 text-center">
          <span className="hidden md:inline">Concept demo built by </span>
          <span className="md:hidden">Demo · </span>
          <span className="font-heading italic text-white/85 text-base">{siteConfig.brandName}</span>
          <span className="hidden lg:inline"> · fictional brand, fully working 3D</span>
        </span>
        <Link
          to={`/contact?plan=${planId}`}
          className="shrink-0 px-3 sm:px-4 py-1.5 rounded-full bg-white text-black font-medium hover:bg-white/90"
        >
          Get a site like this
        </Link>
      </div>
    </div>

    {children}

    <div className="bg-black text-white border-t border-white/10">
      <div className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-widest font-mono text-white/55">Built by {siteConfig.brandName}</p>
        <h2 className="font-heading italic text-4xl sm:text-5xl mt-3">Want your product in 3D like this?</h2>
        <p className="mt-3 text-white/70 font-light max-w-xl mx-auto">
          Fast on Indian mobile networks, built on real-time WebGL. Our 3D Mix plan starts at ₹7,999, with no hidden charges.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to={`/contact?plan=${planId}`} className="px-6 py-3 rounded-full bg-white text-black text-sm font-medium hover:bg-white/90">
            Get a free quote
          </Link>
          <Link to="/work" className="px-6 py-3 rounded-full border border-white/25 text-sm hover:bg-white/10">
            See more demos
          </Link>
        </div>
      </div>
    </div>
  </div>
);

interface ViewerProps {
  mountRef: React.RefObject<HTMLDivElement | null>;
  status: SceneStatus;
  className?: string;
  hintClassName?: string;
  fallback?: React.ReactNode;
}

/** The canvas container, with loading state, no-WebGL fallback and a one-time interaction hint. */
export const Viewer: React.FC<ViewerProps> = ({ mountRef, status, className = "", hintClassName = "text-white/70", fallback }) => {
  const [touched, setTouched] = useState(false);
  return (
    <div className={`relative ${className}`} onPointerDown={() => setTouched(true)}>
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-8 w-8 rounded-full border-2 border-current border-t-transparent animate-spin opacity-50" />
        </div>
      )}
      {status === "unsupported" && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm opacity-80">
          {fallback ?? "3D preview needs WebGL, which this browser has turned off. Try Chrome, Safari or Edge."}
        </div>
      )}
      {status === "ready" && !touched && (
        <div className={`absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none text-[11px] tracking-wide px-3 py-1 rounded-full bg-black/30 backdrop-blur-sm ${hintClassName}`}>
          Drag to rotate · Scroll or pinch to zoom
        </div>
      )}
    </div>
  );
};

