import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { siteConfig, getWhatsAppUrl, getMailtoUrl, getPhoneUrl, formatINR } from "../config";
import { sanitize, checkSubmission, recordSubmission } from "../lib/spamGuard";
import { FadingVideo } from "./FadingVideo";
import { WhatsAppIcon, PhoneIcon, MailIcon, CheckIcon, ClockIcon, ArrowUpRight } from "./Icons";

const VIDEO_URL = siteConfig.media.contactVideo;

/** Only a real Google Apps Script web-app URL is ever contacted. */
const ENDPOINT = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(siteConfig.enquiryEndpoint)
  ? siteConfig.enquiryEndpoint
  : "";

const SERVICES = [
  "2D Website",
  "3D Website",
  "E-Commerce",
  "Landing Page",
  "Brand & Logo",
  "SEO & Speed",
  "Maintenance",
  "WhatsApp Automation",
  "Other",
];

const PLANS = [
  ...siteConfig.pricingPlans.map((p) => ({ id: p.id, name: p.name, price: formatINR(p.price) })),
  { id: "custom", name: "Not sure yet", price: "We'll suggest one" },
];

const TIMELINES = ["As soon as possible", "Within a month", "1-2 months", "Just exploring"];

const STEPS = [
  { title: "What do you need?", hint: "Pick a plan and anything you need help with." },
  { title: "Tell us about it", hint: "A few lines is plenty. Skip anything you're unsure of." },
  { title: "Where can we reach you?", hint: "We reply on WhatsApp, usually within a few hours." },
] as const;

const DRAFT_KEY = "vyor_enquiry_draft_v2";
const ease = [0.16, 1, 0.3, 1] as const;

type Draft = {
  plan: string;
  services: string[];
  message: string;
  timeline: string;
  name: string;
  phone: string;
  email: string;
};

const EMPTY: Draft = { plan: "", services: [], message: "", timeline: "", name: "", phone: "", email: "" };

function loadDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return EMPTY;
    const d = JSON.parse(raw) as Partial<Draft>;
    return {
      ...EMPTY,
      ...d,
      services: Array.isArray(d.services) ? d.services.filter((s) => SERVICES.includes(s)) : [],
    };
  } catch {
    return EMPTY;
  }
}

function saveDraft(d: Draft | null) {
  try {
    if (d) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage blocked: the draft simply isn't kept across refreshes */
  }
}

/** Indian mobile: returns the 10-digit number, or "" if it isn't valid. */
function normalisePhone(v: string): string {
  let d = v.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

/* ---------------------------------------------------------------- UI bits */

const Chip: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}> = ({ active, onClick, children, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`relative text-[13px] font-medium px-3 py-2 rounded-xl border transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] ${
      active
        ? "bg-black text-white border-black"
        : "bg-white text-gray-700 border-gray-200 hover:border-gray-400 hover:text-black"
    } ${className}`}
  >
    {children}
  </button>
);

const fieldClass =
  "w-full text-[15px] px-3.5 py-3 rounded-xl border bg-white text-black placeholder-gray-400 outline-none transition-[border-color,box-shadow] duration-200 focus:border-black focus:ring-4 focus:ring-black/5";

const Field: React.FC<{
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
  htmlFor: string;
}> = ({ label, optional, error, children, htmlFor }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={htmlFor} className="text-[13px] font-medium text-gray-800">
      {label} {optional && <span className="text-gray-400 font-normal">(optional)</span>}
    </label>
    {children}
    <AnimatePresence initial={false}>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="text-xs text-red-600"
          role="alert"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
);

const Spinner = () => (
  <span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" aria-hidden="true" />
);

/* ---------------------------------------------------------------- Section */

export const SayHelloSection: React.FC<{ initialPlan?: string }> = ({ initialPlan = "" }) => {
  const [draft, setDraft] = useState<Draft>(() => {
    const d = loadDraft();
    return PLANS.some((p) => p.id === initialPlan) ? { ...d, plan: initialPlan } : d;
  });
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  // "direct" = delivered to the studio's WhatsApp by the site; "redirect" = client sends it from WhatsApp
  const [sentVia, setSentVia] = useState<"direct" | "redirect">("direct");
  const [formError, setFormError] = useState("");

  const cardRef = useRef<HTMLDivElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);

  // Anti-bot: honeypot + fill-time trap
  const [honeypot, setHoneypot] = useState("");
  const startedAt = useRef<number>(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Keep the draft if the visitor refreshes or pops over to WhatsApp and back
  useEffect(() => {
    if (!sent) saveDraft(draft);
  }, [draft, sent]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key as string]) setErrors((e) => ({ ...e, [key as string]: "" }));
    if (formError) setFormError("");
  };

  const toggleService = (s: string) =>
    update("services", draft.services.includes(s) ? draft.services.filter((x) => x !== s) : [...draft.services, s]);

  const planLabel = useMemo(() => {
    const p = PLANS.find((x) => x.id === draft.plan);
    return p ? (p.id === "custom" ? p.name : `${p.name} · ${p.price}`) : "";
  }, [draft.plan]);

  const validate = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0 && !draft.plan && draft.services.length === 0) {
      e.step0 = "Pick a plan or at least one service (or \"Not sure yet\").";
    }
    if (s === 2) {
      if (sanitize(draft.name, 80).length < 2) e.name = "Please enter your name.";
      if (!normalisePhone(draft.phone)) e.phone = "Enter a valid 10-digit mobile number.";
      const em = sanitize(draft.email, 100);
      if (em && !EMAIL_RE.test(em)) e.email = "That email doesn't look right.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // After a step change, bring the card top into view on phones and focus the first field
  const settle = useCallback(() => {
    requestAnimationFrame(() => settleNow());
  }, []);
  const settleNow = () => {
    const card = cardRef.current;
    if (card) {
      const top = card.getBoundingClientRect().top;
      if (top < 72 || top > window.innerHeight * 0.6) {
        window.scrollTo({ top: window.scrollY + top - 88, behavior: "smooth" });
      }
    }
    const first = stepBodyRef.current?.querySelector<HTMLElement>("input, textarea");
    if (first && window.matchMedia("(pointer: fine)").matches) first.focus({ preventScroll: true });
  };

  const go = (to: number) => {
    if (to > step && !validate(step)) return;
    setDir(to > step ? 1 : -1);
    setStep(to);
    setErrors({});
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (sending) return;
    if (step < 2) return go(step + 1);
    if (!validate(2)) return;

    const cleanName = sanitize(draft.name, 80);
    const cleanEmail = sanitize(draft.email, 100);
    const cleanMessage = sanitize(draft.message, 1000);
    const phone = normalisePhone(draft.phone);
    const services = draft.services.filter((s) => SERVICES.includes(s));
    const plan = planLabel || "Not selected";
    const timeline = TIMELINES.includes(draft.timeline) ? draft.timeline : "Not specified";

    const fingerprint = [cleanName, phone, cleanEmail, plan, services.join(","), cleanMessage].join("|").toLowerCase();
    const guard = checkSubmission({ honeypot, startedAt: startedAt.current, fingerprint, message: cleanMessage });
    if (!guard.ok) {
      if (guard.silent) {
        setSent(true);
        return;
      }
      setFormError(guard.reason ?? "Please try again in a moment.");
      return;
    }

    setFormError("");
    setSending(true);
    recordSubmission(fingerprint);

    const waText = `Hi ${siteConfig.brandName}, here are my website requirements:
• Name: ${cleanName}
• WhatsApp / Mobile: +91 ${phone}
• Email: ${cleanEmail || "Not given"}
• Plan: ${plan}
• I need help with: ${services.length ? services.join(", ") : "Not sure yet"}
• Timeline: ${timeline}
• Requirements: ${cleanMessage || "Would like to discuss a website."}`;

    // 1) Save the enquiry to the studio's Google Sheet inbox (+ email / WhatsApp alert).
    //    text/plain keeps this a "simple" request, so the browser sends it without a
    //    CORS preflight, which Apps Script cannot answer.
    let delivered = false;
    if (ENDPOINT) {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 15000);
      try {
        const r = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            name: cleanName,
            phone,
            email: cleanEmail,
            plan,
            services,
            timeline,
            message: cleanMessage,
            page: window.location.pathname + window.location.search,
            company_site: honeypot,
          }),
          redirect: "follow",
          credentials: "omit",
          referrerPolicy: "no-referrer",
          signal: ctrl.signal,
        });
        const data = r.ok ? await r.json().catch(() => null) : null;
        delivered = data?.ok === true;
      } catch {
        delivered = false;
      } finally {
        window.clearTimeout(timer);
      }
    }

    setSending(false);
    saveDraft(null);
    setSentVia(delivered ? "direct" : "redirect");
    setSent(true);

    // 2) Fallback: open WhatsApp in this same tab (never blocked like a pop-up), with the
    //    enquiry already typed to our number. The client just taps send.
    if (!delivered) {
      window.setTimeout(() => {
        window.location.href = getWhatsAppUrl(waText);
      }, 900);
    }
  };

  const resetForm = () => {
    setDraft(EMPTY);
    setStep(0);
    setDir(-1);
    setSent(false);
    setErrors({});
    startedAt.current = Date.now();
  };

  // Enter moves forward in single-line inputs (textarea keeps its newline)
  const onKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    const t = e.target as HTMLElement;
    if (e.key === "Enter" && t.tagName === "INPUT" && step < 2) {
      e.preventDefault();
      go(step + 1);
    }
  };

  const progress = sent ? 100 : ((step + 1) / STEPS.length) * 100;

  return (
    <section className="relative w-full min-h-[100svh] overflow-hidden" aria-labelledby="contact-heading">
      {/* Background video */}
      <div className="absolute inset-0">
        <FadingVideo src={VIDEO_URL} loop priority className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/15 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl min-h-[100svh] px-4 sm:px-8 lg:px-12 pt-[104px] md:pt-[120px] pb-10 md:pb-14 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-14">
        {/* ---------- Left: headline + direct contact ---------- */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="lg:flex-1 flex flex-col gap-5 sm:gap-6 lg:pb-6"
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs text-white/90 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#25D366] animate-pulse" />
            Taking new projects · {siteConfig.hours}
          </span>

          <h1
            id="contact-heading"
            className="text-white text-[2.5rem] leading-[1.05] sm:text-5xl xl:text-6xl font-medium tracking-tight drop-shadow-lg max-w-xl"
          >
            Tell us about your website.{" "}
            <span className="font-heading italic font-normal text-amber-100">We'll take it from there.</span>
          </h1>

          <p className="text-white/80 text-[15px] sm:text-base max-w-md leading-relaxed">
            Three quick steps, under a minute. Your brief lands straight on our WhatsApp and a real person
            replies with a clear quote. No calls unless you want one.
          </p>

          {/* Direct contact buttons */}
          <div className="flex flex-wrap gap-2.5">
            <a
              href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I'm reaching out from your website.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-[#25D366] text-black px-4 py-2.5 text-sm font-semibold shadow-lg hover:brightness-105 transition active:scale-95"
            >
              <WhatsAppIcon size={17} />
              <span className="sm:hidden">WhatsApp</span>
              <span className="hidden sm:inline">Chat on WhatsApp</span>
            </a>
            <a
              href={getPhoneUrl()}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/25 backdrop-blur-md text-white px-4 py-2.5 text-sm font-medium hover:bg-white/20 transition active:scale-95"
            >
              <PhoneIcon size={15} />
              <span className="sm:hidden">Call</span>
              <span className="hidden sm:inline">{siteConfig.phoneDisplay}</span>
            </a>
            <a
              href={getMailtoUrl("New Website Brief")}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/25 backdrop-blur-md text-white px-4 py-2.5 text-sm font-medium hover:bg-white/20 transition active:scale-95"
            >
              <MailIcon size={15} />
              Email
            </a>
          </div>

          <ul className="hidden sm:flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
            <li className="flex items-center gap-2">
              <CheckIcon size={15} className="text-amber-200" /> Fixed INR price, no hidden charges
            </li>
            <li className="flex items-center gap-2">
              <ClockIcon size={15} className="text-amber-200" /> Reply within 24 hours
            </li>
          </ul>
        </motion.div>

        {/* ---------- Right: step-by-step enquiry card ---------- */}
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.08 }}
          className="w-full lg:w-[520px] shrink-0 scroll-mt-24"
        >
          <div className="bg-white text-black rounded-3xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
            {/* Progress */}
            <div className="h-1 bg-gray-100">
              <motion.div
                className="h-full bg-black origin-left"
                initial={false}
                animate={{ scaleX: progress / 100 }}
                transition={{ duration: 0.45, ease }}
              />
            </div>

            <div className="p-5 sm:p-7">
              <AnimatePresence mode="wait" initial={false}>
                {sent ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease }}
                    className="flex flex-col items-center text-center py-8 gap-4 min-h-[420px] justify-center"
                    role="status"
                    aria-live="polite"
                  >
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.1 }}
                      className="w-16 h-16 rounded-full bg-[#25D366]/15 text-[#128C4B] flex items-center justify-center"
                    >
                      <CheckIcon size={30} />
                    </motion.div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                      {sentVia === "direct" ? "Got it, thank you!" : "Opening WhatsApp…"}
                    </h2>
                    <p className="text-[15px] text-gray-600 max-w-sm leading-relaxed">
                      {sentVia === "direct"
                        ? `Your requirements have reached us. We'll reply on WhatsApp within 24 hours (${siteConfig.hours}).`
                        : `Your message is typed and ready. Just tap send in WhatsApp and we'll reply within 24 hours (${siteConfig.hours}).`}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                      <a
                        href={getWhatsAppUrl(`Hi ${siteConfig.brandName}, I just sent my website requirements.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-black text-white px-5 py-2.5 text-sm font-semibold hover:bg-gray-800 transition active:scale-95"
                      >
                        <WhatsAppIcon size={16} /> Open WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-sm font-medium text-gray-600 underline underline-offset-4 hover:text-black transition-colors"
                      >
                        Send another enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    onKeyDown={onKeyDown}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col"
                    aria-label="Website enquiry form"
                  >
                    {/* Honeypot: hidden from people, bots fill it */}
                    <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                      <input
                        type="text"
                        name="company_site"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {/* Step header */}
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-400">
                        Step {step + 1} of {STEPS.length}
                      </span>
                      <div className="flex gap-1.5" aria-hidden="true">
                        {STEPS.map((_, i) => (
                          <span
                            key={i}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              i === step ? "w-6 bg-black" : i < step ? "w-1.5 bg-black" : "w-1.5 bg-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Step body (slides left/right) */}
                    <div className="relative min-h-[420px] sm:min-h-[424px]">
                      <AnimatePresence mode="wait" custom={dir} initial={false} onExitComplete={settle}>
                        <motion.div
                          key={step}
                          ref={stepBodyRef}
                          custom={dir}
                          initial={{ opacity: 0, x: dir * 28 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: dir * -28 }}
                          transition={{ duration: 0.28, ease }}
                          className="flex flex-col gap-5"
                        >
                          <div>
                            <h2 className="text-[22px] sm:text-2xl font-semibold tracking-tight">{STEPS[step].title}</h2>
                            <p className="text-sm text-gray-500 mt-1">{STEPS[step].hint}</p>
                          </div>

                          {step === 0 && (
                            <>
                              <div className="flex flex-col gap-2">
                                <span className="text-[13px] font-medium text-gray-800">Choose a plan</span>
                                <div className="grid grid-cols-2 gap-2">
                                  {PLANS.map((p) => {
                                    const active = draft.plan === p.id;
                                    return (
                                      <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => update("plan", active ? "" : p.id)}
                                        aria-pressed={active}
                                        className={`text-left rounded-2xl border px-3.5 py-3 transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] ${
                                          active
                                            ? "border-black bg-gray-50 ring-1 ring-black"
                                            : "border-gray-200 hover:border-gray-400"
                                        }`}
                                      >
                                        <span className="flex items-center justify-between gap-2">
                                          <span className="text-sm font-semibold leading-tight">{p.name}</span>
                                          <span
                                            className={`h-4 w-4 shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                                              active ? "bg-black border-black text-white" : "border-gray-300"
                                            }`}
                                          >
                                            {active && <CheckIcon size={10} />}
                                          </span>
                                        </span>
                                        <span className="block text-xs text-gray-500 mt-1">{p.price}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="flex flex-col gap-2">
                                <span className="text-[13px] font-medium text-gray-800">I need help with</span>
                                <div className="flex flex-wrap gap-2">
                                  {SERVICES.map((s) => (
                                    <Chip key={s} active={draft.services.includes(s)} onClick={() => toggleService(s)}>
                                      {s}
                                    </Chip>
                                  ))}
                                </div>
                              </div>

                              {errors.step0 && (
                                <p role="alert" className="text-xs text-red-600 -mt-2">
                                  {errors.step0}
                                </p>
                              )}
                            </>
                          )}

                          {step === 1 && (
                            <>
                              <Field label="Your project" optional htmlFor="enq-message">
                                <textarea
                                  id="enq-message"
                                  rows={5}
                                  maxLength={1000}
                                  placeholder="What your business does, pages you need, current website (if any), sites you like…"
                                  value={draft.message}
                                  onChange={(e) => update("message", e.target.value)}
                                  className={`${fieldClass} border-gray-200 resize-none leading-relaxed`}
                                />
                                <span className="text-[11px] text-gray-400 self-end -mt-1">
                                  {draft.message.length}/1000
                                </span>
                              </Field>

                              <div className="flex flex-col gap-2">
                                <span className="text-[13px] font-medium text-gray-800">
                                  When do you want to launch? <span className="text-gray-400 font-normal">(optional)</span>
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {TIMELINES.map((t) => (
                                    <Chip
                                      key={t}
                                      active={draft.timeline === t}
                                      onClick={() => update("timeline", draft.timeline === t ? "" : t)}
                                    >
                                      {t}
                                    </Chip>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}

                          {step === 2 && (
                            <>
                              <Field label="Full name" htmlFor="enq-name" error={errors.name}>
                                <input
                                  id="enq-name"
                                  type="text"
                                  autoComplete="name"
                                  maxLength={80}
                                  placeholder="Your name"
                                  value={draft.name}
                                  onChange={(e) => update("name", e.target.value)}
                                  aria-invalid={!!errors.name}
                                  className={`${fieldClass} ${errors.name ? "border-red-400" : "border-gray-200"}`}
                                />
                              </Field>

                              <Field label="WhatsApp number" htmlFor="enq-phone" error={errors.phone}>
                                <div
                                  className={`flex items-stretch rounded-xl border bg-white transition-[border-color,box-shadow] duration-200 focus-within:border-black focus-within:ring-4 focus-within:ring-black/5 ${
                                    errors.phone ? "border-red-400" : "border-gray-200"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 pl-3.5 pr-2.5 text-[15px] text-gray-500 border-r border-gray-200">
                                    🇮🇳 +91
                                  </span>
                                  <input
                                    id="enq-phone"
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel-national"
                                    maxLength={14}
                                    placeholder="98765 43210"
                                    value={draft.phone}
                                    onChange={(e) => update("phone", e.target.value.replace(/[^\d\s+-]/g, ""))}
                                    aria-invalid={!!errors.phone}
                                    className="flex-1 min-w-0 text-[15px] px-3 py-3 rounded-r-xl bg-transparent text-black placeholder-gray-400 outline-none"
                                  />
                                </div>
                              </Field>

                              <Field label="Email" optional htmlFor="enq-email" error={errors.email}>
                                <input
                                  id="enq-email"
                                  type="email"
                                  inputMode="email"
                                  autoComplete="email"
                                  maxLength={100}
                                  placeholder="you@company.com"
                                  value={draft.email}
                                  onChange={(e) => update("email", e.target.value)}
                                  aria-invalid={!!errors.email}
                                  className={`${fieldClass} ${errors.email ? "border-red-400" : "border-gray-200"}`}
                                />
                              </Field>

                              {/* Mini summary of earlier steps */}
                              <button
                                type="button"
                                onClick={() => go(0)}
                                className="text-left rounded-2xl bg-gray-50 border border-gray-100 px-4 py-3 text-xs text-gray-600 hover:bg-gray-100 transition-colors"
                              >
                                <span className="flex items-center justify-between font-medium text-gray-800 mb-1">
                                  Your brief <span className="text-gray-400 font-normal underline">Edit</span>
                                </span>
                                <span className="line-clamp-2">
                                  {[planLabel, draft.services.join(", "), draft.timeline].filter(Boolean).join(" · ") ||
                                    "Not sure yet"}
                                </span>
                              </button>
                            </>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs text-red-600 mt-3">
                        {formError}
                      </p>
                    )}

                    {/* Navigation */}
                    <div className="flex items-center gap-3 mt-5">
                      {step > 0 && (
                        <button
                          type="button"
                          onClick={() => go(step - 1)}
                          className="h-12 px-5 rounded-2xl border border-gray-200 text-sm font-medium text-gray-700 hover:border-gray-400 hover:text-black transition active:scale-95"
                        >
                          Back
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={sending}
                        className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-2xl bg-black text-white text-sm font-semibold hover:bg-gray-800 transition active:scale-[0.98] disabled:opacity-70"
                      >
                        {sending ? (
                          <>
                            <Spinner /> Sending…
                          </>
                        ) : step < 2 ? (
                          <>
                            Continue <ArrowUpRight size={16} className="rotate-45" />
                          </>
                        ) : (
                          <>
                            <WhatsAppIcon size={16} /> Send my requirements
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-500 text-center mt-3 leading-relaxed">
                      {step < 2
                        ? "Your details are used only to reply to this enquiry. We never sell or share them."
                        : (
                          <>
                            By sending, you agree we may contact you about this enquiry on WhatsApp, phone or email,
                            as set out in our{" "}
                            <Link to="/privacy" className="underline underline-offset-2 hover:text-black">
                              Privacy Policy
                            </Link>
                            .
                          </>
                        )}
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
