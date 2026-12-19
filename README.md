# Vyor Studio — Website

The public website of **Vyor Studio**, a website-design studio from Jaipur, India, offering premium 2D and immersive 3D websites for Indian brands — fixed INR pricing, WhatsApp-first enquiries, and live interactive 3D demos.

![Home](docs/screenshots/home.png)

## The story

I ran Vyor Studio for about **3 months** and it made **₹60,000+ in revenue** from real client work. After that I closed the studio to focus on building software products instead of client websites. This repo is the studio's own website, open-sourced as a case study — the same site clients saw, with contact details replaced by placeholders.

What it taught me: selling is a skill separate from building, fixed pricing removes negotiation friction, and a live demo closes better than a pitch deck.

## What's inside

- **Pages:** Home, Services, Pricing, Work, Process, About, Contact + Privacy, Terms, Refund and Cookie policies
- **Live 3D demos:** four fictional-brand demo sites with real-time Three.js scenes — Aura Botanicals (3D product viewer + cart), Zora Fine Jewels (ring configurator), Meridian Living (clickable 3D tower), Vayu Aerodynamics (drone exploded view)
- **Pricing:** three fixed plans (₹5,999 / ₹7,999 / ₹12,999) with add-ons, all driven from one config file
- **Enquiries:** contact form with spam guard, WhatsApp click-to-chat with pre-filled messages
- **SEO:** per-page meta via react-helmet-async, sitemap, robots.txt, OG/Twitter cards, structured data
- **Deploy configs:** Hostinger (`.htaccess`), Netlify (`netlify.toml`, `_headers`, `_redirects`), Vercel (`vercel.json`), plus a small Node static server (`server.js`)

![Pricing](docs/screenshots/pricing.png)
![Work / 3D demos](docs/screenshots/work.png)

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · Framer Motion · Three.js · React Router

## Run it locally

```bash
npm install
npm run dev        # development server
npm run build      # production build into dist/
npm start          # serve dist/ with the bundled Node server
```

## Make it yours

All branding, contact details, pricing, services, demos, FAQs and process steps live in **one file: `src/config.ts`**. This public copy uses placeholder phone/email/domain — replace them there (and in `public/sitemap.xml`, `public/robots.txt`, `index.html`) before deploying. Background videos are expected at `public/media/hero-bloom.mp4` and `public/media/contact-loop.mp4`.

## Author

Khushvardhan Singh
