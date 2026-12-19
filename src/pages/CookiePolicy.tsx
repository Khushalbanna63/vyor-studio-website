import React from "react";
import { siteConfig } from "../config";
import { LegalPage, B, Mail } from "../components/LegalPage";
import { openCookieSettings } from "../components/CookieBanner";

const rows: [string, string, string, string][] = [
  ["vyor_cookie_consent_v1", "Local storage", "Remembers that you saw the cookie notice and your choice", "Until you clear it"],
  ["vyor_enquiry_draft_v2", "Session storage", "Keeps your half-filled enquiry form if you refresh the page", "Until you close the tab, or the form is sent"],
  ["vyor_enquiry_guard_v1", "Local storage", "Anti-spam: times of your recent enquiry sends (no personal details)", "Rolling 1 hour"],
  ["vyor_hero_bloom_v2", "Session storage", "Stops the home-page video from replaying during the same visit", "Until you close the tab"],
];

export const CookiePolicy: React.FC = () => (
  <LegalPage
    seoTitle={`Cookie Policy | ${siteConfig.brandName}`}
    seoDescription={`${siteConfig.brandName} uses no tracking or advertising cookies. See exactly what small, essential items the website stores in your browser.`}
    pathname="/cookies"
    heading="Cookie Policy"
    subtitle="No tracking, no ads, no selling. Here is every item this website stores in your browser."
    sections={[
      {
        heading: "The short version",
        body: (
          <p>
            This website does <B>not</B> use analytics, advertising, social-media or other tracking cookies, and it does
            not set any cookies of its own. It only keeps a few small, strictly necessary items in your browser's
            storage so the site works properly. These do not identify you and are never sent to us.
          </p>
        ),
      },
      {
        heading: "What is stored",
        body: (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[560px] text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="text-white/90 border-b border-white/15">
                  <th className="py-2 pr-3 font-medium">Name</th>
                  <th className="py-2 pr-3 font-medium">Type</th>
                  <th className="py-2 pr-3 font-medium">Purpose</th>
                  <th className="py-2 font-medium">Kept for</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r[0]} className="border-b border-white/10 align-top">
                    <td className="py-2 pr-3 font-mono text-[11px] text-white/85 break-all">{r[0]}</td>
                    <td className="py-2 pr-3">{r[1]}</td>
                    <td className="py-2 pr-3">{r[2]}</td>
                    <td className="py-2">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      },
      {
        heading: "Third parties",
        body: (
          <p>
            Fonts load from Google Fonts and background videos from a content delivery network. Those providers receive
            your IP address to send the files, as with any website, but we do not allow them to place tracking cookies
            through our site. If you click a WhatsApp button you go to WhatsApp, which follows Meta's own privacy policy.
          </p>
        ),
      },
      {
        heading: "Your choices",
        body: (
          <>
            <p>
              Because everything above is essential, the site works without asking. You can still clear these items at
              any time in your browser settings, or browse in a private window. If we ever add analytics, it will stay
              switched off until you click Accept, and you will be able to change your mind here.
            </p>
            <p>
              <button
                type="button"
                onClick={openCookieSettings}
                className="mt-1 px-4 py-2 rounded-full text-xs font-medium bg-white text-black hover:bg-white/90 transition"
              >
                Open cookie settings
              </button>
            </p>
          </>
        ),
      },
      {
        heading: "Questions",
        body: (
          <p>
            Email <Mail />. More about how we handle personal data is in our Privacy Policy.
          </p>
        ),
      },
    ]}
  />
);
