import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig, getWhatsAppUrl } from "../config";
import { WhatsAppIcon } from "./Icons";

export const FloatingWhatsApp: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  // Hide the bubble while another WhatsApp button or the footer is on screen,
  // so it never covers content or duplicates a visible call-to-action.
  const [covered, setCovered] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onScreen.add(e.target);
          else onScreen.delete(e.target);
        }
        setCovered(onScreen.size > 0);
      },
      { threshold: 0.2 }
    );
    // wait for the new page to render before looking for its buttons
    const t = setTimeout(() => {
      document
        .querySelectorAll('main a[href*="wa.me"], footer')
        .forEach((el) => io.observe(el));
    }, 600);
    return () => {
      clearTimeout(t);
      io.disconnect();
      setCovered(false);
    };
  }, [pathname]);

  // The contact page is already a WhatsApp form; a floating bubble would sit on its buttons.
  const hideHere = pathname === "/contact";

  return (
    <AnimatePresence>
      {visible && !covered && !hideHere && (
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center gap-3"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Tooltip on hover */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, x: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: 10, filter: "blur(4px)" }}
                transition={{ duration: 0.2 }}
                className="hidden sm:block liquid-glass-strong px-3.5 py-1.5 rounded-full text-xs font-medium text-white shadow-xl pointer-events-none"
              >
                Chat on WhatsApp
              </motion.div>
            )}
          </AnimatePresence>

          {/* Glowing pulse ring */}
          <div className="relative">
            <span className="absolute -inset-1 rounded-full bg-[#25D366]/20 animate-ping pointer-events-none" />
            <a
              href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'm visiting your website and have a question.`)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat directly on WhatsApp"
              className="relative flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-full liquid-glass-strong text-[#25D366] shadow-2xl transition-transform hover:scale-110 active:scale-95 border border-white/20"
            >
              <WhatsAppIcon size={26} className="text-[#25D366]" />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
