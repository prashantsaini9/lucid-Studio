import type { Metadata } from "next";
import "./globals.css";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { WebApplicationSchema, OrganizationSchema } from "@/components/JsonLdSchema";

export const metadata: Metadata = {
  title: {
    default: "LucideForge Studio — 2,070+ Free Lucide Icons | SVG to ICO Converter",
    template: "%s | LucideForge",
  },
  description: SITE_CONFIG.description,
  keywords: SITE_CONFIG.keywords,
  authors: [{ name: SITE_CONFIG.author, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.author,
  publisher: SITE_CONFIG.author,
  metadataBase: new URL(SITE_CONFIG.url),
  alternates: {
    canonical: canonicalUrl("/"),
  },
  openGraph: {
    title: "LucideForge Studio — 2,070+ Free Lucide Icons | SVG to ICO Converter",
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    type: "website",
    locale: SITE_CONFIG.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: "LucideForge Studio — 2,070+ Free Lucide Icons",
    description: SITE_CONFIG.description,
    creator: SITE_CONFIG.socials.twitter,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "b433b47caa563e3e",
  },
  category: "technology",
  other: {
    "ai-content-declaration": "This website contains original, human-written content about Lucide icons, SVG-to-ICO conversion, and web development tools."
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen bg-black text-zinc-100 antialiased selection:bg-white selection:text-black">
        {/* JSON-LD Structured Data — Global */}
        <WebApplicationSchema />
        <OrganizationSchema />

        {/* Preconnect for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {children}
      </body>
    </html>
  );
}
