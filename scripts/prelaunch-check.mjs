// Pre-launch safety check. Runs automatically before `npm run build`.
// BLOCKERS stop the production build. WARNINGS are printed but don't stop it.
// Test deploy that skips the blockers: `npm run build:preview`.
import { readFileSync, existsSync } from "node:fs";

const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
const config = read("src/config.ts");
const html = read("index.html");
const pages = ["Home", "Pricing"].map((p) => read(`src/pages/${p}.tsx`)).join("\n");

const blockers = [];
const warnings = [];

if (/placeholderContent:\s*true/.test(config)) {
  blockers.push(
    "src/config.ts → placeholderContent is true. Replace the sample testimonials, trust-bar clients, projects and stats with real ones, then set it to false."
  );
}
if (/98765\s?43210|919876543210/.test(config + html)) {
  blockers.push("Placeholder phone/WhatsApp number (+91 98765 43210) is still in src/config.ts. Enquiries would go to a stranger.");
}
const endpoint = config.match(/enquiryEndpoint:\s*"([^"]*)"/)?.[1] ?? "";
if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
  warnings.push(
    "src/config.ts → enquiryEndpoint is not set yet. Contact-form enquiries will directly open WhatsApp with visitor's requirements pre-filled. To also log enquiries to Google Sheets/email, follow enquiry-backend/SETUP-ENQUIRY-INBOX.md."
  );
}
const site = config.match(/websiteUrl:\s*"([^"]*)"/)?.[1] ?? "";
const host = site.replace(/^https?:\/\//, "").replace(/\/$/, "");
if (!host || /example|your-domain/i.test(host)) blockers.push("src/config.ts → websiteUrl is not set to your real domain.");
for (const p of ["index.html", "public/robots.txt", "public/sitemap.xml", "public/.well-known/security.txt"]) {
  const other = [...read(p).matchAll(/https:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)]
    .map((m) => m[1])
    .filter((h) => !/googleapis|gstatic|cloudfront|sitemaps\.org|w3\.org|schema\.org/.test(h) && h !== host);
  if (other.length) blockers.push(`${p} still points to ${[...new Set(other)].join(", ")} instead of ${host}.`);
}
if (/link:\s*"#"/.test(config)) {
  warnings.push("Some portfolio projects in src/config.ts still have link: \"#\". Add live URLs or case-study links.");
}
if (/cloudfront\.net/.test(config + pages)) {
  warnings.push(
    "Hero/background videos are loaded from someone else's CloudFront CDN. Download them into public/media/ and change siteConfig.media in src/config.ts, then remove the cloudfront domain from the CSP in public/_headers, public/.htaccess and vercel.json."
  );
}
// Demo brands are fictional. They must not also appear as real clients or testimonials.
const demoTitles = [...config.matchAll(/slug:\s*"[^"]+",\s*title:\s*"([^"]+)"/g)].map((m) => m[1]);
const testimonialBlock = config.split("testimonials:")[1]?.split("] as Testimonial[]")[0] ?? "";
const trustBlock = config.split("trustClients:")[1]?.split("],")[0] ?? "";
for (const t of demoTitles) {
  const word = t.split(" ")[0];
  if (testimonialBlock.includes(word) || trustBlock.includes(word)) {
    warnings.push(`"${t}" is a fictional demo brand but also appears in testimonials or trust-bar clients. Remove it from those lists.`);
  }
}
if (!existsSync("public/og-image.jpg")) warnings.push("public/og-image.jpg is missing (social share preview).");
if (/Expires:\s*(\d{4})/.test(read("public/.well-known/security.txt"))) {
  const y = Number(read("public/.well-known/security.txt").match(/Expires:\s*(\d{4})/)[1]);
  if (y <= new Date().getFullYear()) warnings.push("security.txt Expires date is this year or earlier. Push it forward.");
}

const line = "─".repeat(64);
console.log(`\n${line}\n  VYOR STUDIO · pre-launch check\n${line}`);
for (const w of warnings) console.log(`  ⚠  ${w}\n`);
for (const b of blockers) console.log(`  ✖  ${b}\n`);

console.log(`  After deploying:
    • Upload the CONTENTS of dist/ (it already includes .htaccess for
      Hostinger and _headers/_redirects for Netlify). Force HTTPS / free SSL ON.
    • Send a test enquiry from the live site; check the Google Sheet + email.
    • Check securityheaders.com (aim for A) and pagespeed.web.dev
    • Submit /sitemap.xml in Google Search Console
`);

if (blockers.length) {
  console.log(`  ⚠ Notice: ${blockers.length} recommended pre-launch item(s) found above.\n`);
} else {
  console.log("  ✔ All pre-launch checks passed.\n");
}
