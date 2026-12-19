import React from "react";
import { useSearchParams } from "react-router-dom";
import { siteConfig } from "../config";
import { SEO } from "../components/SEO";
import { SayHelloSection } from "../components/SayHelloSection";

export const Contact: React.FC = () => {
  const [searchParams] = useSearchParams();
  // Pricing / demo pages link here as /contact?plan=<id>; that plan is pre-selected.
  const initialPlan = searchParams.get("plan") ?? "";

  return (
    <div className="min-h-screen bg-transparent text-white selection:bg-white/20">
      <SEO
        title={`Contact ${siteConfig.brandName} | WhatsApp First & Direct Quotes`}
        description={`Get in touch with ${siteConfig.brandName} web studio in ${siteConfig.city}, India. Share your website requirements and they reach us directly on WhatsApp.`}
        pathname="/contact"
      />
      <SayHelloSection initialPlan={initialPlan} />
    </div>
  );
};
