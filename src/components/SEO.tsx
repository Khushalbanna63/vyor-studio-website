import React from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { siteConfig } from "../config";

interface SEOProps {
  title?: string;
  description?: string;
  pathname?: string;
  ogType?: string;
  noindex?: boolean;
  image?: string;
  schema?: Record<string, unknown>;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description = siteConfig.shortDescription,
  pathname,
  ogType = "website",
  noindex = false,
  image = `${siteConfig.websiteUrl}/og-image.jpg`,
  schema,
}) => {
  const location = useLocation();
  const currentPath = pathname !== undefined ? pathname : location.pathname;
  const canonicalUrl = `${siteConfig.websiteUrl}${currentPath === "/" ? "" : currentPath}`;

  const fullTitle = title
    ? `${title}`
    : `${siteConfig.brandName} | 2D & 3D Website Design in ${siteConfig.city}, India | From ₹5,999`;

  // Default LocalBusiness and ProfessionalService schema with OfferCatalog in INR
  const defaultSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.websiteUrl}/#website`,
        url: siteConfig.websiteUrl,
        name: siteConfig.brandName,
        description: siteConfig.shortDescription,
        inLanguage: "en-IN",
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteConfig.websiteUrl}/#organization`,
        name: siteConfig.brandName,
        image: `${siteConfig.websiteUrl}/og-image.jpg`,
        logo: `${siteConfig.websiteUrl}/icon-512.png`,
        url: siteConfig.websiteUrl,
        telephone: siteConfig.phoneRaw,
        email: siteConfig.email,
        priceRange: "₹₹",
        currenciesAccepted: "INR",
        paymentAccepted: "UPI, Bank Transfer",
        founder: { "@type": "Person", name: siteConfig.ownerName },
        address: {
          "@type": "PostalAddress",
          addressLocality: siteConfig.city,
          addressRegion: "Rajasthan",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 26.9124,
          longitude: 75.7873,
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "10:00",
          closes: "19:00",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Website Design & Development Services",
          itemListElement: siteConfig.pricingPlans.map((plan) => ({
            "@type": "Offer",
            name: plan.name,
            description: plan.subtitle,
            price: plan.price,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
          })),
        },
      },
    ],
  };

  const finalSchema = schema || defaultSchema;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      )}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:site_name" content={siteConfig.brandName} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Structured Data (JSON-LD) */}
      <script type="application/ld+json">
        {JSON.stringify(finalSchema)}
      </script>
    </Helmet>
  );
};
