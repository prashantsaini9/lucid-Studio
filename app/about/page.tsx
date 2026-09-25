import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { OrganizationSchema, BreadcrumbSchema, FAQSchema } from "@/components/JsonLdSchema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQSection } from "@/components/FAQSection";
import { Footer } from "@/components/Footer";
import { Layers, Shield, Zap, Globe, Heart, Code, Users, Code2 } from "lucide-react";

export const metadata: Metadata = {
  title: "About LucideForge Studio — Free Open-Source Icon Studio | LucideForge",
  description:
    "LucideForge Studio is a free, open-source icon studio for browsing 2,000+ Lucide icons, customizing SVG icons, and generating multi-resolution Windows ICO files — entirely client-side. Learn about our mission, features, and the team.",
  alternates: { canonical: canonicalUrl("/about") },
  openGraph: {
    title: "About LucideForge Studio",
    description: "Free, open-source icon studio with 2,000+ Lucide icons.",
    url: canonicalUrl("/about"),
    siteName: SITE_CONFIG.name,
    type: "website",
  },
};

const aboutFaqs = [
  {
    question: "What is LucideForge Studio?",
    answer:
      "LucideForge Studio is a free, open-source web application for browsing, customizing, and exporting icons from the Lucide icon library. It features over 2,070 SVG icons organized into 8 categories, with tools for adjusting stroke color, stroke width, and icon size. You can export icons as multi-resolution Windows ICO files, PNG images at any resolution, or copy raw SVG markup — all processed entirely in your browser with no server upload required.",
  },
  {
    question: "Is LucideForge Studio free?",
    answer:
      "Yes, LucideForge Studio is 100% free and open-source. There are no paid tiers, no sign-up requirements, no watermarks, and no usage limits. The tool runs entirely in your browser, so there are no server costs on our end. The Lucide icons themselves are MIT-licensed, permitting free use in personal and commercial projects.",
  },
  {
    question: "Does LucideForge upload my files to a server?",
    answer:
      "No. All processing — including SVG-to-ICO conversion, PNG rasterization, and SVG customization — happens entirely in your browser using client-side JavaScript. Your icons and custom SVGs are never transmitted to any server. This ensures complete privacy and eliminates data security concerns, making LucideForge suitable for use with proprietary or confidential icon assets.",
  },
  {
    question: "Who created LucideForge Studio?",
    answer:
      "LucideForge Studio was created by an independent development team passionate about making high-quality icon tools accessible to everyone. It is built with Next.js, React, and TypeScript, and uses the Lucide icon library (an open-source community fork of Feather Icons with 23,900+ GitHub stars). LucideForge is not officially affiliated with the Lucide project, but it uses and promotes their excellent icon library.",
  },
  {
    question: "How is LucideForge different from lucide.dev?",
    answer:
      "Lucide.dev is the official Lucide icon library website, focused on icon browsing and documentation for developers. LucideForge Studio is a specialized tool built on top of the Lucide library that adds: (1) SVG-to-ICO conversion for Windows desktop applications, (2) multi-resolution ICO generation with selectable sizes, (3) batch export of multiple icons as ZIP, (4) custom SVG import and conversion, and (5) a free CDN API for embedding icons via HTML or JavaScript. Think of lucide.dev as the documentation and LucideForge as the production tool.",
  },
  {
    question: "Can I use LucideForge for my company's project?",
    answer:
      "Absolutely. Both LucideForge Studio and the underlying Lucide icons are MIT-licensed, which permits unrestricted use in commercial products, SaaS applications, client projects, mobile apps, desktop software, and any other medium. No attribution is required, though it's always appreciated.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <OrganizationSchema />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: canonicalUrl("/") },
          { name: "About", url: canonicalUrl("/about") },
        ]}
      />
      <FAQSchema faqs={aboutFaqs} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: "About" }]} />

        {/* Hero */}
        <div className="mt-6 mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-700">
              <Layers className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">About LucideForge Studio</h1>
              <p className="text-sm text-zinc-400">Free, Open-Source Icon Studio for Developers & Designers</p>
            </div>
          </div>

          <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl mt-4">
            LucideForge Studio is a professional-grade web application for browsing, customizing,
            and exporting icons from the Lucide open-source icon library. With over 2,070 hand-crafted
            SVG icons, real-time customization, multi-format export (SVG, PNG, ICO), and a free CDN
            API — it&apos;s the most complete Lucide icon tool available. And it runs entirely in your
            browser — no server upload, no sign-up, no cost.
          </p>
        </div>

        {/* Key Features */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-6">Why Developers Choose LucideForge</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Shield, title: "100% Client-Side", desc: "All processing happens in your browser. Your icons never leave your machine — no server upload, no data collection." },
              { icon: Zap, title: "Instant Export", desc: "Download any icon as SVG, PNG, or multi-resolution Windows ICO in under 2 seconds. No waiting, no queues." },
              { icon: Code, title: "Developer-First", desc: "Copy-ready code snippets for React, Vue, Svelte, Angular, and vanilla HTML. Tree-shakable imports, TypeScript definitions." },
              { icon: Globe, title: "Free CDN API", desc: "Embed any Lucide icon on your website via our free CDN — just add a script tag and use data attributes." },
              { icon: Users, title: "2,070+ Icons", desc: "The complete Lucide library, organized into 8 categories, with real-time search, filters, and batch export." },
              { icon: Heart, title: "Open Source (MIT)", desc: "Both LucideForge and the Lucide icons are MIT-licensed. Free for personal and commercial use without attribution." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
                <Icon className="h-5 w-5 text-zinc-400 mb-2" />
                <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Mission */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4">Our Mission</h2>
          <div className="text-sm text-zinc-400 leading-relaxed space-y-3 max-w-2xl">
            <p>
              We believe that high-quality icon tools should be free, private, and accessible to everyone.
              Too many icon conversion tools require server uploads (risking data privacy), impose usage
              limits (frustrating developers), or charge subscription fees (excluding hobbyists and students).
            </p>
            <p>
              LucideForge Studio eliminates all three barriers. By running entirely in the browser,
              we ensure your icons stay on your machine. By being open-source and free, we make
              professional icon tools available to every developer and designer — regardless of budget
              or location.
            </p>
            <p>
              Our goal is to be the most useful, most trustworthy, and most developer-friendly icon
              studio on the web. If we can save you 5 minutes of searching for the right icon, or
              spare you from uploading proprietary assets to a third-party converter — we&apos;ve
              succeeded.
            </p>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4">Built With</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { name: "Next.js 16", desc: "React framework with App Router & SSG" },
              { name: "React 19", desc: "UI component library" },
              { name: "TypeScript", desc: "Type-safe development" },
              { name: "Lucide Icons", desc: "2,070+ open-source SVG icons" },
              { name: "Canvas API", desc: "Client-side SVG rasterization" },
              { name: "Tailwind CSS", desc: "Utility-first styling" },
            ].map(({ name, desc }) => (
              <div key={name} className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
                <p className="text-xs font-semibold text-zinc-200">{name}</p>
                <p className="text-[11px] text-zinc-500">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-12">
          <FAQSection title="Frequently Asked Questions" faqs={aboutFaqs} />
        </section>

        {/* CTA Links */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6">
          <h2 className="text-sm font-bold text-white mb-3">Get Started</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-xl bg-white text-black px-4 py-2 text-xs font-semibold hover:bg-zinc-200 transition-all"
            >
              Browse All Icons
            </Link>
            <Link
              href="/tools/svg-to-ico"
              className="rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 px-4 py-2 text-xs font-medium hover:bg-zinc-800 hover:text-white transition-all"
            >
              SVG to ICO Converter
            </Link>
            <Link
              href="/blog"
              className="rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 px-4 py-2 text-xs font-medium hover:bg-zinc-800 hover:text-white transition-all"
            >
              Read Our Blog
            </Link>
            <a
              href={SITE_CONFIG.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-300 px-4 py-2 text-xs font-medium hover:bg-zinc-800 hover:text-white transition-all flex items-center gap-1.5"
            >
              <Code2 className="h-3.5 w-3.5" /> GitHub
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
