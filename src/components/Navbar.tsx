import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { siteConfig, getWhatsAppUrl } from "../config";
import { ArrowUpRight, WhatsAppIcon, MenuIcon, CloseIcon } from "./Icons";

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const [prevPath, setPrevPath] = useState(location.pathname);
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname);
    setMobileMenuOpen(false);
  }

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  // Prevent body scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const navLinks = siteConfig.navLinks;
  const usesLightPage = ["/services", "/pricing", "/work", "/process", "/about"].includes(
    location.pathname,
  );
  const logoTone = usesLightPage
    ? "opacity-85 brightness-0"
    : "opacity-95 brightness-0 invert sepia saturate-[0.5] hue-rotate-[345deg] drop-shadow-[0_2px_12px_rgba(242,225,190,0.25)]";

  // Frosted bar behind the floating nav once the page scrolls, so headings
  // never slide visibly underneath the logo and menu buttons.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        setScrolled(window.scrollY > 24);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 lg:px-16 pointer-events-none">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 -top-4 h-[88px] -z-10 transition-opacity duration-300 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background: "linear-gradient(180deg, rgba(18,14,10,0.92) 0%, rgba(18,14,10,0.7) 60%, rgba(18,14,10,0) 100%)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            maskImage: "linear-gradient(180deg, #000 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg, #000 70%, transparent 100%)",
          }}
        />
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left: Vyor Studio brand mark */}
          <Link
            to="/"
            aria-label={`${siteConfig.brandName} Home`}
            className="pointer-events-auto relative h-12 w-36 sm:w-44 overflow-hidden transition-transform hover:scale-[1.03] active:scale-95"
          >
            <img
              src={`${import.meta.env.BASE_URL}brand/vyor-logo.webp`}
              width={640}
              height={349}
              decoding="async"
              alt={`${siteConfig.brandName} — Website Design & Development`}
              className={`absolute left-0 top-1/2 w-full max-w-none -translate-y-1/2 ${logoTone}`}
            />
          </Link>

          {/* Center: Desktop Navigation Pill with NavLinks + WhatsApp CTA */}
          <nav
            aria-label="Main Navigation"
            className="pointer-events-auto hidden lg:flex items-center gap-1 liquid-glass rounded-full px-2 py-1.5 shadow-2xl backdrop-blur-xl"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 text-sm font-medium transition-all duration-200 rounded-full ${
                    isActive
                      ? "text-white liquid-glass-strong shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] bg-white/10"
                      : "text-white/80 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <div className="h-4 w-px bg-white/15 mx-1" />

            {/* Primary CTA inside pill: quote form */}
            <Link
              to="/contact"
              className="group flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium rounded-full bg-white text-black transition-all hover:bg-white/90 active:scale-95"
            >
              <span>Get a Quote</span>
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </nav>

          {/* Right: WhatsApp Pill (Desktop) & Hamburger (Mobile) */}
          <div className="pointer-events-auto flex items-center gap-3">
            {/* Desktop right WhatsApp icon pill */}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Direct WhatsApp Message"
              className="hidden sm:flex lg:flex items-center justify-center h-12 px-4 rounded-full liquid-glass gap-2 text-sm text-white/90 hover:text-white hover:bg-white/5 transition-all active:scale-95"
            >
              <WhatsAppIcon size={18} className="text-[#25D366]" />
              <span className="hidden md:inline font-medium">WhatsApp</span>
            </a>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden h-12 w-12 rounded-full liquid-glass flex items-center justify-center text-white active:scale-95 transition-all"
            >
              {mobileMenuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Mobile Menu (Liquid Glass Strong) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            // Opacity only: animating backdrop-filter blur made the menu stutter on phones.
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-[#140f0b]/[0.97] flex flex-col justify-between p-8 pt-28 lg:hidden overscroll-contain"
          >
            <div className="flex flex-col gap-5 my-auto">
              {navLinks.map((link, idx) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * idx, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <NavLink
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block font-heading italic text-4xl tracking-tight transition-colors ${
                        isActive ? "text-white underline decoration-white/40" : "text-white/60 hover:text-white"
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </motion.div>
              ))}
            </div>

            {/* Mobile Menu Footer CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.35 }}
              className="pt-6 border-t border-white/10 flex flex-col gap-4"
            >
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-full liquid-glass border border-white/25 text-white font-medium text-base active:scale-95"
              >
                <span>Get a Free Quote</span>
                <ArrowUpRight size={18} />
              </Link>
              <a
                href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'd like a website quote`)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-white text-black font-medium text-base active:scale-95"
              >
                <WhatsAppIcon size={20} className="text-[#25D366]" />
                <span>Chat on WhatsApp</span>
                <ArrowUpRight size={18} />
              </a>

              <div className="flex items-center justify-between text-xs text-white/50">
                <span>{siteConfig.locationDisplay}</span>
                <span>{siteConfig.hours}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
