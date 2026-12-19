import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig } from "../config";
import { ShieldIcon, CloseIcon } from "./Icons";

const STORAGE_KEY = "vyor_cookie_consent_v1";
const OPEN_EVENT = "vyor:cookie-settings";

type Consent = { analytics: boolean; timestamp: number };

/** True only if analytics exist AND the visitor clicked Accept. Check this before loading any tracker. */
export function hasAnalyticsConsent(): boolean {
  if (!siteConfig.analyticsEnabled) return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Consent).analytics === true : false;
  } catch {
    return false;
  }
}

/** Re-opens the banner (footer link / cookie policy button), so consent can be changed any time. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function save(analytics: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ analytics, timestamp: Date.now() } satisfies Consent));
  } catch {
    // storage blocked: the notice simply shows again next visit
  }
}

export const CookieBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        // Short delay so it doesn't jump in during the first paint
        timer = window.setTimeout(() => setShowBanner(true), 1200);
      }
    } catch {
      timer = window.setTimeout(() => setShowBanner(true), 1200);
    }
    const reopen = () => setShowBanner(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(OPEN_EVENT, reopen);
    };
  }, []);

  const choose = (analytics: boolean) => {
    save(analytics);
    setShowBanner(false);
  };

  const askConsent = siteConfig.analyticsEnabled;

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          aria-describedby="cookie-text"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed bottom-24 sm:bottom-5 left-4 right-4 sm:left-5 sm:right-auto sm:max-w-md z-[60] liquid-glass-bright rounded-2xl p-5 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg liquid-glass flex items-center justify-center text-amber-300">
                <ShieldIcon size={14} />
              </div>
              <span id="cookie-title" className="text-xs uppercase font-mono tracking-wider text-white/90 font-medium">
                Privacy &amp; Cookies
              </span>
            </div>
            <button
              type="button"
              onClick={() => choose(false)}
              aria-label="Close cookie notice"
              className="text-white/60 hover:text-white transition-colors p-2 -m-1"
            >
              <CloseIcon size={14} />
            </button>
          </div>

          <p id="cookie-text" className="text-xs text-white/80 font-light leading-relaxed mb-4">
            {askConsent
              ? "We use essential storage to run this site and, only if you accept, privacy-friendly analytics to improve it. You can change your choice any time from the footer."
              : "No tracking or advertising cookies here. We only keep a few essential items in your browser so the site and enquiry form work."}
          </p>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <Link
              to="/cookies"
              onClick={() => setShowBanner(false)}
              className="text-[11px] text-white/70 hover:text-white underline underline-offset-2 transition-colors"
            >
              Cookie Policy
            </Link>

            <div className="flex items-center gap-2">
              {askConsent ? (
                <>
                  <button
                    type="button"
                    onClick={() => choose(false)}
                    className="px-4 py-1.5 rounded-full text-xs font-medium border border-white/30 text-white hover:bg-white/10 transition-colors"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => choose(true)}
                    className="px-4 py-1.5 rounded-full text-xs font-medium bg-white text-black hover:bg-white/90 transition-all active:scale-95 shadow-md"
                  >
                    Accept
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => choose(false)}
                  className="px-5 py-1.5 rounded-full text-xs font-medium bg-white text-black hover:bg-white/90 transition-all active:scale-95 shadow-md"
                >
                  Got it
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
