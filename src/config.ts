// Studio Configuration & Business Information
// Edit values in this file to update branding, location, contact, and pricing across the entire site.

export interface PricingPlan {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  popular?: boolean;
  gstNote: string;
  delivery: string;
  features: string[];
  ctaText: string;
  whatsappMessage: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  icon: string;
}

export interface WorkProject {
  id: string;
  title: string;
  client: string;
  category: '2D' | '3D Mix' | 'Custom';
  industry: string;
  description: string;
  stats: string;
  year: string;
  gradient: string;
  tags: string[];
  link: string;
}

export interface DemoSite {
  slug: string;
  title: string;
  industry: string;
  category: "3D Mix" | "Custom";
  planId: string;
  description: string;
  features: string[];
  gradient: string;
  accent: string;
  /** Preview screenshot in public/work/ (16:9) */
  image?: string;
}

export interface ProcessStep {
  step: string;
  number: number;
  title: string;
  duration: string;
  description: string;
  /** One-line version for compact cards (home page) */
  summary: string;
  deliverables: string[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  city: string;
  rating: number;
  comment: string;
  planTaken: string;
}

export const siteConfig = {
  // ------------------------------------------------------------------
  // LAUNCH GATE: set to false only once the testimonials, trust-bar
  // client names, portfolio projects and stats below are REAL.
  // While true, `npm run build` refuses to make a production build
  // (use `npm run build:preview` for test deploys). Publishing invented
  // reviews or clients can breach India's consumer-protection rules on
  // fake reviews, and it damages trust if a customer checks.
  // ------------------------------------------------------------------
  placeholderContent: false,

  // Brand details
  brandName: "Vyor Studio",
  brandInitial: "V",
  ownerName: "Khushvardhan Singh",
  tagline: "Crafted in depth. Built to sell.",
  shortDescription: "A Jaipur design studio crafting premium 2D and immersive 3D websites for ambitious Indian brands. Fast on every phone, one fixed INR price with no hidden charges, and real people on WhatsApp.",
  
  // Location & Hours
  city: "Jaipur",
  country: "India",
  locationDisplay: "Jaipur, Rajasthan, India. Serving clients across India and worldwide.",
  hours: "Mon-Sat, 10 AM-7 PM IST",
  
  // Contact details
  phoneDisplay: "+91 98765 43210",
  phoneRaw: "+919876543210",
  whatsAppDisplay: "+91 98765 43210",
  whatsAppNumber: "919876543210", // wa.me format
  email: "hello@example.com",
  websiteUrl: "https://example.com",

  // ------------------------------------------------------------------
  // ENQUIRY INBOX: paste your Google Apps Script "Web app" URL here
  // (see enquiry-backend/SETUP-ENQUIRY-INBOX.md). Every contact-form
  // submission is then saved to your Google Sheet + emailed to you.
  // If left empty, the form falls back to opening WhatsApp for the client.
  // Must look like: https://script.google.com/macros/s/XXXX/exec
  // ------------------------------------------------------------------
  enquiryEndpoint: "",

  // Background videos. They currently stream from an external CDN you don't control.
  // Download both files, put them in public/media/ with these names, then change
  // these two lines to `${import.meta.env.BASE_URL}media/hero-bloom.mp4` and `${import.meta.env.BASE_URL}media/contact-loop.mp4`.
  media: {
    heroVideo:
      `${import.meta.env.BASE_URL}media/hero-bloom.mp4`,
    contactVideo:
      `${import.meta.env.BASE_URL}media/contact-loop.mp4`,
  },

  // Pricing & Currency
  currency: "INR",
  currencySymbol: "₹",
  gstNote: "No GST added: the price you see is what you pay",
  gstStatus: "Not GST-registered yet, so no GST is charged",

  // Trust Bar Clients
  trustClients: [] as string[],

  // Navigation Links
  navLinks: [
    { label: "Home", path: "/" },
    { label: "Services", path: "/services" },
    { label: "Pricing", path: "/pricing" },
    { label: "Work", path: "/work" },
    { label: "Process", path: "/process" },
    { label: "About", path: "/about" },
    { label: "Contact", path: "/contact" },
  ],

  // Footer Legal Links
  legalLinks: [
    { label: "Privacy Policy", path: "/privacy" },
    { label: "Terms of Service", path: "/terms" },
    { label: "Refund Policy", path: "/refund-policy" },
    { label: "Cookie Policy", path: "/cookies" },
  ],

  // Date shown at the top of every legal page. Update it whenever you change a policy.
  legalUpdated: "1 October 2026",

  // Turn on only after adding an analytics tool. The cookie banner then asks for
  // consent (Accept / Reject) and analytics must load only after Accept.
  analyticsEnabled: false,

  // Pricing Plans
  pricingPlans: [
    {
      id: "2d-website",
      name: "2D Website",
      subtitle: "For small businesses and personal brands looking for a clean, lightning-fast web presence.",
      price: 5999,
      popular: false,
      gstNote: "Final price · no GST added",
      delivery: "7-10 days",
      features: [
        "Up to 5 custom designed pages",
        "Modern, bespoke 2D UI/UX design",
        "Fully responsive on mobile, tablet & desktop",
        "Interactive contact form + direct WhatsApp button",
        "Core on-page SEO & Google Search Console indexing",
        "Google Maps, social links & business schema",
        "1 dedicated revision round",
        "1 year free high-speed cloud hosting setup & domain connection",
        "Written invoice & payment receipt for your records",
      ],
      ctaText: "Get Started",
      whatsappMessage: "Hi Vyor Studio, I'm interested in the ₹5,999 2D Website plan. Can we discuss?",
    },
    {
      id: "3d-mix",
      name: "3D Mix",
      subtitle: "2D website plus interactive 3D elements that captivate visitors and drive instant conversions.",
      price: 7999,
      popular: true,
      gstNote: "Final price · no GST added",
      delivery: "12-15 days",
      features: [
        "Everything included in 2D Website plan",
        "Up to 7 custom pages & responsive sections",
        "Interactive 3D hero section or 360° product viewer",
        "Scroll-driven cinematic micro-animations",
        "Optimised WebGL loading for smooth 4G/5G Indian mobile networks",
        "Advanced on-page SEO & Google Analytics 4 tracking",
        "2 dedicated revision rounds",
        "30 days free priority technical support",
        "Fast turnaround with dedicated project lead",
      ],
      ctaText: "Choose 3D Mix",
      whatsappMessage: "Hi Vyor Studio, I'd like to get started with the ₹7,999 3D Mix plan (Most Popular).",
    },
    {
      id: "fully-customised",
      name: "Fully Customised",
      subtitle: "Bespoke digital engineering, high-end 3D environments, and custom conversion systems.",
      price: 12999,
      popular: false,
      gstNote: "Final price · no GST added",
      delivery: "3-4 weeks",
      features: [
        "Everything included in 3D Mix plan",
        "Up to 12 pages or completely custom tailored scope",
        "Fully custom 3D scenes, shaders, and spatial interaction",
        "Custom features: appointment booking, product catalog, CMS or payments",
        "Deep performance tuning (targeting a 95+ Google PageSpeed score)",
        "Advanced schema markup, rich snippets & meta architecture",
        "3 comprehensive revision rounds",
        "90 days priority post-launch support & maintenance",
        "Full intellectual property & source code handover",
      ],
      ctaText: "Book Custom Build",
      whatsappMessage: "Hi Vyor Studio, I have custom requirements and would like to book the ₹12,999 Fully Customised build.",
    },
  ] as PricingPlan[],

  // Pricing Add-ons
  addOns: [
    { title: "Extra page", price: 499, unit: "per page", description: "Design, layout, copy fitting & responsive optimization" },
    { title: "Logo & Brand Design", price: 1499, unit: "one-time", description: "Primary mark, monochrome variant, favicon & typography guide" },
    { title: "Content Writing", price: 999, unit: "per page", description: "High-converting, SEO-optimised Indian English copy" },
    { title: "Monthly Maintenance", price: 999, unit: "per month", description: "Security updates, content changes, speed audits & WhatsApp support" },
  ],

  // Services list
  services: [
    {
      id: "2d-design",
      title: "2D Website Design",
      description: "Clean, ultra-fast, modern web interfaces tailored to your brand identity, built to convert casual clicks into paid customers.",
      tags: ["Brand Systems", "UI/UX", "High Conversion", "Responsive"],
      icon: "ImageIcon",
    },
    {
      id: "3d-development",
      title: "3D Website Development",
      description: "Interactive 3D scenes, 360° product showcases, and WebGL animations, engineered to load seamlessly across Indian mobile connections.",
      tags: ["Three.js", "WebGL", "React", "Mobile Fast"],
      icon: "MovieIcon",
    },
    {
      id: "ecommerce",
      title: "E-commerce & D2C Stores",
      description: "High-speed storefronts with UPI/Razorpay integration, WhatsApp ordering, catalogue management, and friction-free checkouts.",
      tags: ["Razorpay", "UPI", "Product Catalog", "Conversion"],
      icon: "RupeeIcon",
    },
    {
      id: "landing-pages",
      title: "High-Converting Landing Pages",
      description: "Laser-focused single page sites designed for Meta Ads, Google Ads, and product launches with razor-sharp value props and instant WhatsApp chat.",
      tags: ["Ad Campaigns", "A/B Ready", "Speed Optimized", "Instant Leads"],
      icon: "LightbulbIcon",
    },
    {
      id: "brand-identity",
      title: "Brand Identity & Logo",
      description: "Modern visual identities, vector logos, curated color palettes, and typography guidelines that make your business look like an industry leader.",
      tags: ["Vector Logo", "Typography", "Palette", "Favicon Kit"],
      icon: "StarIcon",
    },
    {
      id: "seo-speed",
      title: "SEO & Speed Optimisation",
      description: "Semantic HTML5, JSON-LD structured data, image compression, and Core Web Vitals optimization to rank higher on Google search results.",
      tags: ["Core Web Vitals", "Schema.org", "Google Indexing", "Fast Loading"],
      icon: "GlobeIcon",
    },
    {
      id: "maintenance",
      title: "Website Maintenance & Care",
      description: "Monthly backups, domain & SSL monitoring, dependency updates, and on-demand content tweaks with priority WhatsApp turnaround.",
      tags: ["Monthly Backups", "SSL Check", "Content Updates", "WhatsApp Priority"],
      icon: "ShieldIcon",
    },
    {
      id: "whatsapp-integration",
      title: "WhatsApp & Lead Automation",
      description: "Direct-to-WhatsApp smart buttons, pre-filled quotation inquiries, email notifications, and automated CRM hookups so you never lose a lead.",
      tags: ["Direct wa.me", "Instant Alerts", "CRM Integration", "Zero Drop-off"],
      icon: "WhatsAppIcon",
    },
  ] as ServiceItem[],

  // Portfolio Work Projects
  projects: [
    // Add real client projects here once they launch (with the client's permission).
  ] as WorkProject[],

  // Live 3D demo websites (fictional brands, fully working). Shown on /work and the home page.
  demos: [
    {
      slug: "aura-botanicals",
      image: `${import.meta.env.BASE_URL}work/aura-botanicals.webp`,
      title: "Aura Botanicals",
      industry: "D2C Skincare",
      category: "3D Mix",
      planId: "3d-mix",
      description: "Glass serum bottle in real-time 3D. Switch shades live, pick a size and add to a working cart.",
      features: ["3D product viewer", "Live shade switching", "Working cart"],
      gradient: "from-amber-900/50 via-stone-900 to-black",
      accent: "#f0a53a",
    },
    {
      slug: "zora-fine-jewels",
      image: `${import.meta.env.BASE_URL}work/zora-fine-jewels.webp`,
      title: "Zora Fine Jewels",
      industry: "Luxury Jewellery",
      category: "3D Mix",
      planId: "3d-mix",
      description: "Design an engagement ring: metal, gemstone and carat with sparkling faceted stones and live pricing.",
      features: ["Ring configurator", "Live pricing", "Consultation booking"],
      gradient: "from-yellow-900/40 via-neutral-900 to-black",
      accent: "#d4af6a",
    },
    {
      slug: "meridian-living",
      image: `${import.meta.env.BASE_URL}work/meridian-living.webp`,
      title: "Meridian Living",
      industry: "Luxury Real Estate",
      category: "Custom",
      planId: "fully-customised",
      description: "A sea-facing tower in 3D. Click any floor for price and sea view, filter by typology, switch day and night.",
      features: ["Clickable floors", "Day / dusk / night", "Site-visit booking"],
      gradient: "from-sky-900/50 via-slate-900 to-black",
      accent: "#b08d57",
    },
    {
      slug: "vayu-aerodynamics",
      image: `${import.meta.env.BASE_URL}work/vayu-aerodynamics.webp`,
      title: "Vayu Aerodynamics",
      industry: "Aerospace & Drones",
      category: "Custom",
      planId: "fully-customised",
      description: "Heavy-lift drone with spinning rotors, survey flight, exploded engineering view and live telemetry HUD.",
      features: ["Exploded view", "Flight modes", "Live telemetry"],
      gradient: "from-cyan-900/50 via-slate-950 to-black",
      accent: "#27c7ff",
    },
  ] as DemoSite[],

  // Process Steps
  processSteps: [
    {
      step: "01",
      number: 1,
      title: "Discovery & Scope",
      duration: "Day 1 – 2",
      description: "We connect over WhatsApp or Google Meet to understand your business goals, target audience, preferred visual references, and conversion targets.",
      summary: "We learn your goals, audience and taste over a quick WhatsApp or Meet call.",
      deliverables: ["Project roadmap", "Sitemap & feature list", "Transparent quote & 50% advance agreement"],
    },
    {
      step: "02",
      number: 2,
      title: "Design & 3D Prototyping",
      duration: "Day 3 – 6",
      description: "We create interactive Figma layouts and 3D visual models using our dark liquid glass design language. You see exactly how your site looks and feels before a single line of production code is written.",
      summary: "You see and feel your site in interactive designs before any code is written.",
      deliverables: ["High-fidelity interactive mockup", "3D asset preview", "Revision feedback round"],
    },
    {
      step: "03",
      number: 3,
      title: "Engineering & Motion",
      duration: "Day 7 – 12",
      description: "We build your site in modern React, Vite, and Tailwind with custom Framer Motion animations. We rigorously optimize assets to ensure instant loading even on 4G cellular connections across India.",
      summary: "Hand-built in React with smooth motion, tuned to load fast on Indian 4G.",
      deliverables: ["Responsive React application", "Optimized WebGL/3D integration", "WhatsApp & contact form wiring"],
    },
    {
      step: "04",
      number: 4,
      title: "Testing, SEO & Review",
      duration: "Day 13 – 15",
      description: "Comprehensive cross-device testing across iPhones, Androids, MacBooks, and PCs. We configure on-page SEO, social sharing cards, analytics, and execute your revision requests.",
      summary: "Tested on real phones and laptops, SEO set up, and your feedback applied.",
      deliverables: ["Mobile & browser audit", "Core Web Vitals check", "Client revision implementation"],
    },
    {
      step: "05",
      number: 5,
      title: "Launch & Handover",
      duration: "Launch Day",
      description: "We deploy your website to your custom domain with free SSL, hand over all credentials, provide a written invoice, and stand by with prompt post-launch WhatsApp support.",
      summary: "Live on your domain with SSL, every login handed over, and support on call.",
      deliverables: ["Live website on your domain", "Invoice & payment receipt", "Free post-launch warranty support"],
    },
  ] as ProcessStep[],

  // FAQs
  faqs: [
    {
      question: "What is included in the price?",
      answer: "Every plan includes complete custom UI design, responsive mobile-friendly development, contact form integration, direct WhatsApp click-to-chat button, on-page SEO setup, social media links, revision rounds, and free deployment on your domain with an SSL certificate. No surprise hidden charges.",
    },
    {
      question: "Do you charge GST on top of the price?",
      answer: "No. We are a new studio and not GST-registered yet, so no GST is added. The listed price is the full price you pay, and you get a written invoice and payment receipt for your records.",
    },
    {
      question: "Do you provide hosting and a domain?",
      answer: "Yes. We set up 1 year of fast, secure cloud hosting (for example Cloudflare or Netlify) free on all packages. If you already have a domain from GoDaddy, Hostinger, or Namecheap, we connect it at no extra cost. If you don't have one, we guide you to buy your .com or .in domain in your own name.",
    },
    {
      question: "Can I upgrade my website later?",
      answer: "Absolutely. You can start with the ₹5,999 2D Website to launch quickly, and upgrade to the ₹7,999 3D Mix or custom interactive features as your business scales. We credit your initial investment towards the upgrade.",
    },
    {
      question: "How many revision rounds do I get?",
      answer: "The 2D Website plan includes 1 structured revision round, the 3D Mix includes 2 revision rounds, and the Fully Customised plan includes 3 comprehensive revision rounds. We share staging links throughout so there are never any surprises at launch.",
    },
    {
      question: "What if I need something custom like a booking system or Razorpay?",
      answer: "We build custom functionality all the time! Whether you need Razorpay or UPI payment collection, Calendly/WhatsApp appointment booking, multi-city dealer locators, or dynamic catalogs, we can scope it under our Fully Customised plan or add it as an affordable add-on.",
    },
    {
      question: "What is your refund policy?",
      answer: "Cancel before we start and you get your full advance back. If after seeing the first design concept you feel we are not the right fit, you can cancel before development starts and get 50% of the advance back. Once you approve the design and development starts, the advance is non-refundable because that time is reserved for you. Full details are on our Refund Policy page.",
    },
  ] as FAQItem[],

  // Client Testimonials
  testimonials: [
    // Add real, verifiable client reviews here. The sections appear automatically.
  ] as Testimonial[],

  // Key Studio Statistics
  stats: [
    { value: "₹5,999", label: "Starting Price", sub: "Fixed quote in writing" },
    { value: "1-4 Wks", label: "Typical Launch", sub: "From first call to live" },
    { value: "50%", label: "Paid at Handover", sub: "Half upfront, half after you approve" },
    { value: "4", label: "Live 3D Demos", sub: "Try them before you hire us" },
  ],
};

// Helper: Format number into Indian Rupee format (e.g. ₹5,999 / ₹12,999)
export function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}

// Helper: Generate WhatsApp link with encoded message
export function getWhatsAppUrl(customMessage?: string): string {
  const defaultMsg = `Hi ${siteConfig.brandName}, I'd like a website quote.`;
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${siteConfig.whatsAppNumber}?text=${text}`;
}

// Helper: Generate mailto link
export function getMailtoUrl(subject?: string, body?: string): string {
  const subj = encodeURIComponent(subject || "Website Enquiry");
  const bod = body ? `&body=${encodeURIComponent(body)}` : "";
  return `mailto:${siteConfig.email}?subject=${subj}${bod}`;
}

// Helper: Generate phone link
export function getPhoneUrl(): string {
  return `tel:${siteConfig.phoneRaw}`;
}
