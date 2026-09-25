/** Site-wide SEO configuration — single source of truth */

export const SITE_CONFIG = {
  name: "LucideForge Studio",
  tagline: "Professional SVG to Multi-Resolution Windows ICO Converter",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://lucid-liard.vercel.app",
  description:
    "Free, open-source icon studio with 2,000+ Lucide icons. Browse, customize stroke & colors, import custom SVGs, and generate multi-resolution Windows .ico files — entirely client-side, no upload required.",
  keywords: [
    "lucide icons",
    "lucid icons",
    "lucid forge",
    "lucideforge",
    "lucid lizard",
    "lucid liard",
    "icons",
    "free icons",
    "download free icons",
    "lucid react icons",
    "react icons lucid",
    "lucide vs lucid icons",
    "svg to ico converter",
    "ico generator",
    "lucide icon list",
    "lucide react icons",
    "windows icon generator",
    "favicon generator",
    "multi-resolution ico",
    "free icon library",
    "lucide icon search",
    "svg icon customizer",
    "icon download tool",
    "lucide icon studio",
    "open source icons",
    "vector icons free",
  ],
  author: "LucideForge Studio",
  socials: {
    github: "https://github.com/lucideforge",
    twitter: "@lucideforge",
  },
  locale: "en_US",
  themeColor: "#09090b",
};

/** Canonical URL builder */
export function canonicalUrl(path: string = ""): string {
  const base = SITE_CONFIG.url.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

/** Standard Open Graph defaults */
export function defaultOpenGraph() {
  return {
    type: "website" as const,
    locale: SITE_CONFIG.locale,
    siteName: SITE_CONFIG.name,
  };
}
