import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { MotionConfig, motion } from "framer-motion";

// Components
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { ScrollToTop } from "./components/ScrollToTop";
import { SunlightBackdrop } from "./components/SunlightBackdrop";
import { CookieBanner } from "./components/CookieBanner";

// Lazy-loaded routes for performance & code-splitting.
// Each loader is kept so the chunks can be prefetched in the background (see below),
// which makes every page switch feel instant after the first load.
const loaders = {
  home: () => import("./pages/Home"),
  services: () => import("./pages/Services"),
  pricing: () => import("./pages/Pricing"),
  work: () => import("./pages/Work"),
  process: () => import("./pages/Process"),
  about: () => import("./pages/About"),
  contact: () => import("./pages/Contact"),
  privacy: () => import("./pages/Privacy"),
  terms: () => import("./pages/Terms"),
  refund: () => import("./pages/RefundPolicy"),
  cookies: () => import("./pages/CookiePolicy"),
  notFound: () => import("./pages/NotFound"),
};

const Home = lazy(() => loaders.home().then((m) => ({ default: m.Home })));
const Services = lazy(() => loaders.services().then((m) => ({ default: m.Services })));
const Pricing = lazy(() => loaders.pricing().then((m) => ({ default: m.Pricing })));
const Work = lazy(() => loaders.work().then((m) => ({ default: m.Work })));
const Process = lazy(() => loaders.process().then((m) => ({ default: m.Process })));
const About = lazy(() => loaders.about().then((m) => ({ default: m.About })));
const Contact = lazy(() => loaders.contact().then((m) => ({ default: m.Contact })));
const Privacy = lazy(() => loaders.privacy().then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => loaders.terms().then((m) => ({ default: m.Terms })));
const RefundPolicy = lazy(() => loaders.refund().then((m) => ({ default: m.RefundPolicy })));
const CookiePolicy = lazy(() => loaders.cookies().then((m) => ({ default: m.CookiePolicy })));
const AuraDemo = lazy(() => import("./demos/AuraDemo"));
const ZoraDemo = lazy(() => import("./demos/ZoraDemo"));
const MeridianDemo = lazy(() => import("./demos/MeridianDemo"));
const VayuDemo = lazy(() => import("./demos/VayuDemo"));
const NotFound = lazy(() => loaders.notFound().then((m) => ({ default: m.NotFound })));

/**
 * Once the current page has loaded and the browser is idle, quietly download the
 * other main pages (small chunks, no 3D). Skipped on data-saver / 2G connections.
 */
function usePrefetchRoutes() {
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    if (nav.connection?.saveData || ["slow-2g", "2g"].includes(nav.connection?.effectiveType ?? "")) return;
    const order = [loaders.contact, loaders.pricing, loaders.services, loaders.work, loaders.about, loaders.process, loaders.home];
    let cancelled = false;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const run = async () => {
      for (const load of order) {
        if (cancelled) return;
        await load().catch(() => undefined);
      }
    };
    const start = () => (w.requestIdleCallback ? w.requestIdleCallback(run, { timeout: 4000 }) : window.setTimeout(run, 2500));
    const id = document.readyState === "complete" ? start() : undefined;
    const onLoad = () => start();
    if (id === undefined) window.addEventListener("load", onLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
    };
  }, []);
}

// Subtle liquid glass route loader
const RouteLoader: React.FC = () => (
  <div className="min-h-[100svh] flex items-center justify-center route-loader">
    <div className="flex flex-col items-center gap-4">
      <div className="h-10 w-10 rounded-full liquid-glass border border-white/20 animate-spin border-t-white" />
      <span className="text-xs font-mono tracking-widest text-white/40 uppercase">
        Loading Studio...
      </span>
    </div>
  </div>
);

const smoothEase = [0.16, 1, 0.3, 1] as const;

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  // No exit animation: the old page is swapped out immediately and the new one fades
  // in. Waiting for an exit + a chunk download made navigation feel slow.
  return (
    <motion.main
      key={location.pathname}
      id="main-content"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.28, ease: smoothEase }}
      className="flex-1 focus:outline-none"
    >
      <Suspense fallback={<RouteLoader />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/work" element={<Work />} />
          <Route path="/process" element={<Process />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route path="/demo/aura-botanicals" element={<AuraDemo />} />
          <Route path="/demo/zora-fine-jewels" element={<ZoraDemo />} />
          <Route path="/demo/meridian-living" element={<MeridianDemo />} />
          <Route path="/demo/vayu-aerodynamics" element={<VayuDemo />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </motion.main>
  );
};

// Demo sites have their own branding, so the studio navbar/footer are hidden there.
const StudioChrome: React.FC<{ position: "top" | "bottom" }> = ({ position }) => {
  const { pathname } = useLocation();
  if (pathname.startsWith("/demo/")) return null;
  return position === "top" ? <Navbar /> : (
    <>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
};

export function App() {
  usePrefetchRoutes();
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <SunlightBackdrop />
        <div className="min-h-screen text-white flex flex-col justify-between selection:bg-white/20 selection:text-white relative z-[1]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:text-sm"
          >
            Skip to content
          </a>
          <ScrollToTop />
          <StudioChrome position="top" />
          <AnimatedRoutes />
          <StudioChrome position="bottom" />
        </div>
        <CookieBanner />
      </BrowserRouter>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;
