/**
 * JSON-LD Structured Data Components
 * 
 * Provides rich schema markup for:
 * - WebApplication (main tool)
 * - SoftwareApplication (icon library) 
 * - ImageObject (individual icons)
 * - FAQPage (FAQ sections)
 * - BreadcrumbList (navigation)
 * - Article (blog posts)
 * - HowTo (tutorials)
 * - Organization (brand)
 */

import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";

// ── WebApplication Schema (for the main tool) ──
export function WebApplicationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any (Web Browser)",
    browserRequirements: "Requires JavaScript. Compatible with all modern browsers.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "Browse 2,000+ Lucide open-source icons",
      "Customize stroke color, width, and size in real time",
      "Generate multi-resolution Windows .ico files (16px to 512px)",
      "Export icons as PNG in any resolution",
      "Copy raw SVG markup to clipboard",
      "Import and convert custom SVG files",
      "Batch export selected icons as ZIP",
      "100% client-side processing — no server upload required",
      "Free CDN API for embedding icons via HTML or JavaScript",
    ],
    screenshot: canonicalUrl("/og-image.png"),
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.author,
      url: SITE_CONFIG.url,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── Organization Schema ──
export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.author,
    url: SITE_CONFIG.url,
    logo: canonicalUrl("/favicon.ico"),
    sameAs: [
      SITE_CONFIG.socials.github,
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── Individual Icon Schema ──
export function IconSchema({
  name,
  label,
  kebab,
  category,
  tags,
}: {
  name: string;
  label: string;
  kebab: string;
  category: string;
  tags: string[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    name: `${label} — Lucide Icon`,
    description: `Free ${label} icon from the Lucide open-source icon library. Available as SVG, PNG, and Windows ICO. Part of the ${category} category. Tags: ${tags.join(", ")}.`,
    contentUrl: canonicalUrl(`/api/v1/icons/${kebab}.svg`),
    url: canonicalUrl(`/icons/${kebab}`),
    encodingFormat: "image/svg+xml",
    width: "24",
    height: "24",
    license: "https://github.com/lucide-icons/lucide/blob/main/LICENSE",
    acquireLicensePage: canonicalUrl(`/icons/${kebab}`),
    creator: {
      "@type": "Organization",
      name: "Lucide Contributors",
      url: "https://lucide.dev",
    },
    isPartOf: {
      "@type": "CreativeWork",
      name: "Lucide Icon Library",
      url: "https://lucide.dev",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── FAQ Schema ──
export function FAQSchema({
  faqs,
}: {
  faqs: { question: string; answer: string }[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── Breadcrumb Schema ──
export function BreadcrumbSchema({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── Article Schema ──
export function ArticleSchema({
  title,
  description,
  slug,
  publishedAt,
  updatedAt,
  author,
  tags,
  wordCount,
}: {
  title: string;
  description: string;
  slug: string;
  publishedAt: string;
  updatedAt?: string;
  author: string;
  tags: string[];
  wordCount: number;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: canonicalUrl(`/blog/${slug}`),
    datePublished: publishedAt,
    dateModified: updatedAt || publishedAt,
    wordCount,
    keywords: tags.join(", "),
    author: {
      "@type": "Person",
      name: author,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.author,
      url: SITE_CONFIG.url,
      logo: {
        "@type": "ImageObject",
        url: canonicalUrl("/favicon.ico"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl(`/blog/${slug}`),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── HowTo Schema ──
export function HowToSchema({
  name,
  description,
  steps,
  totalTime,
}: {
  name: string;
  description: string;
  steps: { name: string; text: string }[];
  totalTime?: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    totalTime: totalTime || "PT5M",
    step: steps.map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: step.name,
      text: step.text,
    })),
    tool: {
      "@type": "HowToTool",
      name: "LucideForge Studio (Web Browser)",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// ── SoftwareApplication Schema ──
export function SoftwareAppSchema({
  name,
  description,
  url,
}: {
  name: string;
  description: string;
  url: string;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    description,
    url,
    applicationCategory: "DesignApplication",
    operatingSystem: "Web Browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

