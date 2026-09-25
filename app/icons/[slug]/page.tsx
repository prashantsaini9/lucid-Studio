import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ICONS_CATALOG, CATEGORIES, IconMeta } from "@/lib/icons-catalog";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { IconSchema, BreadcrumbSchema, FAQSchema, HowToSchema } from "@/components/JsonLdSchema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQSection } from "@/components/FAQSection";
import { Footer } from "@/components/Footer";
import { IconPageClient } from "@/components/IconPageClient";
import Link from "next/link";

// ── Generate all 2,000+ icon pages at build time ──
export function generateStaticParams() {
  return ICONS_CATALOG.map((icon) => ({
    slug: icon.kebab,
  }));
}

// ── Dynamic Metadata for each icon ──
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const icon = ICONS_CATALOG.find((i) => i.kebab === slug);
  if (!icon) return { title: "Icon Not Found" };

  const title = `${icon.label} Icon — Free Lucide SVG, PNG & ICO Download | LucideForge`;
  const description = `Download the ${icon.label} icon for free as SVG, PNG, or multi-resolution Windows ICO. Part of the ${icon.category} category in the Lucide open-source icon library (2,070+ icons). Customize stroke color, width, and size. No sign-up required.`;

  return {
    title,
    description,
    keywords: [
      `${icon.label} icon`,
      `lucide ${icon.label.toLowerCase()}`,
      `${icon.kebab} icon`,
      `${icon.label.toLowerCase()} svg`,
      `${icon.label.toLowerCase()} icon download`,
      `lucide ${icon.category.toLowerCase()} icons`,
      "lucide icons",
      "free svg icons",
      "ico converter",
    ],
    alternates: {
      canonical: canonicalUrl(`/icons/${slug}`),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl(`/icons/${slug}`),
      siteName: SITE_CONFIG.name,
      type: "website",
      locale: SITE_CONFIG.locale,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

// Helper: get related icons from same category
function getRelatedIcons(icon: IconMeta, count: number = 12): IconMeta[] {
  return ICONS_CATALOG
    .filter((i) => i.category === icon.category && i.name !== icon.name)
    .slice(0, count);
}

// Helper: get icons with similar tags
function getSimilarIcons(icon: IconMeta, count: number = 8): IconMeta[] {
  const scored = ICONS_CATALOG
    .filter((i) => i.name !== icon.name)
    .map((i) => ({
      icon: i,
      score: i.tags.filter((t) => icon.tags.includes(t)).length,
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.icon);
}

// ── Build icon-specific FAQs ──
function getIconFaqs(icon: IconMeta) {
  return [
    {
      question: `What is the ${icon.label} icon in Lucide?`,
      answer: `The ${icon.label} icon is a free, open-source SVG icon from the Lucide icon library. It belongs to the "${icon.category}" category and is identified by the component name "${icon.name}" in code. Like all Lucide icons, it follows a 24×24 pixel grid with 2px strokes and rounded line caps. It is MIT-licensed and free for both personal and commercial use. Tags: ${icon.tags.join(", ")}.`,
    },
    {
      question: `How do I use the ${icon.label} icon in React?`,
      answer: `Install lucide-react (npm install lucide-react), then import the icon by its PascalCase name: import { ${icon.name} } from 'lucide-react'. Use it as a React component: <${icon.name} size={24} color="currentColor" strokeWidth={2} />. You can customize size (number), color (any CSS color), and strokeWidth (default 2). The component also accepts all standard SVG and HTML attributes like className, style, and onClick.`,
    },
    {
      question: `Can I download the ${icon.label} icon as ICO for Windows?`,
      answer: `Yes. On LucideForge Studio, search for "${icon.label}", click the icon to select it, customize the stroke color and width if needed, select your desired ICO resolutions (16px to 256px), and click "Download .ICO". The conversion happens entirely in your browser — no server upload required. You can also download it as PNG at any resolution or copy the raw SVG markup.`,
    },
    {
      question: `How do I use the ${icon.label} icon in Vue or Svelte?`,
      answer: `For Vue 3: Install lucide-vue-next, then import { ${icon.name} } from 'lucide-vue-next' and use <${icon.name} :size="24" /> in your template. For Svelte: Install lucide-svelte, then import { ${icon.name} } from 'lucide-svelte' and use <${icon.name} size={24} /> in your component. Both packages support the same customization props as the React version.`,
    },
    {
      question: `Is the ${icon.label} icon free for commercial use?`,
      answer: `Yes, absolutely. The ${icon.label} icon and all 2,070+ icons in the Lucide library are released under the MIT License. This permits free use in commercial products, SaaS applications, mobile apps, desktop software, and any other medium without attribution requirements or licensing fees.`,
    },
    {
      question: `What is the SVG code for the ${icon.label} icon?`,
      answer: `You can get the exact SVG markup by visiting LucideForge Studio, selecting the ${icon.label} icon, and clicking the "Copy SVG" button. The SVG follows the standard Lucide format: a 24×24 viewBox with stroke-based paths using currentColor, stroke-width="2", stroke-linecap="round", and stroke-linejoin="round". You can also access it via the CDN API at /api/v1/icons/${icon.kebab}.svg.`,
    },
  ];
}

export default async function IconPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const icon = ICONS_CATALOG.find((i) => i.kebab === slug);
  if (!icon) notFound();

  const relatedIcons = getRelatedIcons(icon);
  const similarIcons = getSimilarIcons(icon);
  const faqs = getIconFaqs(icon);

  const categorySlug = icon.category.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-");

  const breadcrumbItems = [
    { name: "Home", url: canonicalUrl("/") },
    { name: "Icons", url: canonicalUrl("/icons/category/" + categorySlug) },
    { name: icon.category, url: canonicalUrl("/icons/category/" + categorySlug) },
    { name: icon.label, url: canonicalUrl(`/icons/${slug}`) },
  ];

  const howToSteps = [
    { name: "Find the icon", text: `Search for "${icon.label}" in the LucideForge Studio icon catalog, or navigate to the ${icon.category} category.` },
    { name: "Customize appearance", text: "Use the Inspector panel to adjust stroke color, stroke width, and preview the icon on different backgrounds." },
    { name: "Select export format", text: "Choose between ICO (multi-resolution Windows icon), PNG (any resolution), or copy the raw SVG markup." },
    { name: "Download or copy", text: `Click "Download .ICO", "Download PNG", or "Copy SVG" to get your customized ${icon.label} icon.` },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Schema Markup */}
      <IconSchema
        name={icon.name}
        label={icon.label}
        kebab={icon.kebab}
        category={icon.category}
        tags={icon.tags}
      />
      <BreadcrumbSchema items={breadcrumbItems} />
      <FAQSchema faqs={faqs} />
      <HowToSchema
        name={`How to Download the ${icon.label} Icon as SVG, PNG, or ICO`}
        description={`Step-by-step guide to download and customize the ${icon.label} Lucide icon using LucideForge Studio.`}
        steps={howToSteps}
        totalTime="PT2M"
      />

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: "Icons", href: `/icons/category/${categorySlug}` },
            { label: icon.category, href: `/icons/category/${categorySlug}` },
            { label: icon.label },
          ]}
        />

        {/* Page Title */}
        <h1 className="text-3xl font-bold text-white mt-4 mb-2">
          {icon.label} Icon — Free Lucide SVG Download
        </h1>
        <p className="text-sm text-zinc-400 mb-8 max-w-2xl leading-relaxed">
          Download the <strong>{icon.label}</strong> icon from the Lucide open-source icon library.
          Available as SVG, PNG, and multi-resolution Windows ICO file.
          Part of the <Link href={`/icons/category/${categorySlug}`} className="text-zinc-300 underline underline-offset-2 hover:text-white">{icon.category}</Link> category.
          MIT Licensed — free for personal and commercial use.
        </p>

        {/* Interactive Icon Preview (Client Component) */}
        <IconPageClient iconName={icon.name} iconLabel={icon.label} iconKebab={icon.kebab} iconCategory={icon.category} iconTags={icon.tags} isCustom={!!icon.isCustom} customSvg={icon.customSvg} />

        {/* ── Detailed Content Section (SEO Content) ── */}
        <section className="mt-16 space-y-10">
          {/* About this icon */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              About the {icon.label} Icon
            </h2>
            <div className="text-sm text-zinc-400 leading-relaxed space-y-3 max-w-3xl">
              <p>
                The <strong>{icon.label}</strong> icon is one of over 2,070 free, open-source icons in the
                Lucide icon library. It is categorized under <strong>{icon.category}</strong> and is commonly
                used in web applications, mobile apps, desktop software, and design projects.
              </p>
              <p>
                Like all Lucide icons, the {icon.label} icon is designed on a consistent 24×24 pixel grid
                with a default stroke width of 2 pixels and rounded line caps. This ensures visual harmony
                when used alongside other Lucide icons in navigation bars, toolbars, buttons, data tables,
                and form elements.
              </p>
              <p>
                The icon is fully customizable — you can adjust the stroke color to any CSS color value,
                change the stroke width from hairline (0.5px) to extra bold (4px), and scale it to any
                size without quality loss thanks to its SVG (vector) format. It is tree-shakable, meaning
                when you import it in your project, only this icon&apos;s code is included in your bundle —
                not the entire 2,070-icon library.
              </p>
              <p>
                Related search terms: {icon.tags.map(t => `"${t}"`).join(", ")}. The component name
                in code is <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-300">{icon.name}</code> and
                the kebab-case identifier is <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-300">{icon.kebab}</code>.
              </p>
            </div>
          </div>

          {/* How to Use */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              How to Use the {icon.label} Icon
            </h2>
            <div className="space-y-5">
              {/* React */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-200 mb-2">React / Next.js</h3>
                <pre className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300 overflow-x-auto">
{`npm install lucide-react

import { ${icon.name} } from 'lucide-react';

// Basic usage
<${icon.name} />

// Customized
<${icon.name} size={32} color="#3b82f6" strokeWidth={1.5} />`}
                </pre>
              </div>

              {/* Vue */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-200 mb-2">Vue 3 / Nuxt</h3>
                <pre className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300 overflow-x-auto">
{`npm install lucide-vue-next

<script setup>
import { ${icon.name} } from 'lucide-vue-next';
</script>

<template>
  <${icon.name} :size="24" color="currentColor" />
</template>`}
                </pre>
              </div>

              {/* Svelte */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-200 mb-2">Svelte / SvelteKit</h3>
                <pre className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300 overflow-x-auto">
{`npm install lucide-svelte

<script>
  import { ${icon.name} } from 'lucide-svelte';
</script>

<${icon.name} size={24} />`}
                </pre>
              </div>

              {/* HTML / CDN */}
              <div>
                <h3 className="text-sm font-semibold text-zinc-200 mb-2">HTML / CDN (No Build Tool)</h3>
                <pre className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300 overflow-x-auto">
{`<!-- Using Lucide CDN -->
<script src="https://unpkg.com/lucide@latest"></script>
<i data-lucide="${icon.kebab}"></i>
<script>lucide.createIcons();</script>

<!-- Or use as an image -->
<img src="/api/v1/icons/${icon.kebab}.svg" alt="${icon.label} icon" width="24" height="24" />`}
                </pre>
              </div>
            </div>
          </div>

          {/* ICO/PNG Download Guide */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              Download {icon.label} as ICO or PNG
            </h2>
            <div className="text-sm text-zinc-400 leading-relaxed space-y-3 max-w-3xl">
              <p>
                Need the {icon.label} icon as a Windows ICO file (for application icons, desktop shortcuts,
                or favicons) or as a PNG image? LucideForge Studio converts it directly in your browser:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-zinc-400">
                <li>Select the <strong>{icon.label}</strong> icon above or search for it in the main studio.</li>
                <li>Customize the stroke color and width using the Inspector panel.</li>
                <li>For ICO: Select your desired resolutions (16px, 32px, 48px, 64px, 128px, 256px) and click <strong>Download .ICO</strong>.</li>
                <li>For PNG: Click <strong>Download PNG</strong> and choose your size (up to 512px).</li>
              </ol>
              <p>
                The conversion is 100% client-side — your icon is never uploaded to any server. The generated
                ICO file contains multi-resolution images, allowing the operating system to automatically
                select the best size for each display context (taskbar, file explorer, Alt+Tab, etc.).
              </p>
            </div>
          </div>

          {/* Related Icons */}
          {relatedIcons.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">
                Related {icon.category} Icons
              </h2>
              <p className="text-sm text-zinc-400 mb-4">
                Browse more icons from the {icon.category} category in the Lucide library:
              </p>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {relatedIcons.map((ri) => (
                  <Link
                    key={ri.name}
                    href={`/icons/${ri.kebab}`}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 hover:border-zinc-600 hover:bg-zinc-900/60 transition-all"
                    title={`${ri.label} icon`}
                  >
                    <span className="text-[11px] text-zinc-400 truncate w-full text-center">
                      {ri.label}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-3">
                <Link
                  href={`/icons/category/${categorySlug}`}
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-2 transition-colors"
                >
                  View all {icon.category} icons →
                </Link>
              </div>
            </div>
          )}

          {/* Similar Icons */}
          {similarIcons.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-white mb-4">
                Similar Icons You Might Like
              </h2>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {similarIcons.map((si) => (
                  <Link
                    key={si.name}
                    href={`/icons/${si.kebab}`}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 hover:border-zinc-600 hover:bg-zinc-900/60 transition-all"
                    title={`${si.label} icon`}
                  >
                    <span className="text-[11px] text-zinc-400 truncate w-full text-center">
                      {si.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* FAQ Section */}
          <FAQSection
            title={`FAQ: ${icon.label} Icon`}
            faqs={faqs}
          />

          {/* Internal Links */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">
              Explore More
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 hover:border-zinc-600 transition-all"
              >
                <h3 className="text-sm font-semibold text-white">Browse All 2,070+ Icons</h3>
                <p className="text-xs text-zinc-400 mt-1">Search, filter, customize, and export any Lucide icon.</p>
              </Link>
              <Link
                href="/tools/svg-to-ico"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 hover:border-zinc-600 transition-all"
              >
                <h3 className="text-sm font-semibold text-white">SVG to ICO Converter</h3>
                <p className="text-xs text-zinc-400 mt-1">Convert any SVG to multi-resolution Windows ICO — free, client-side.</p>
              </Link>
              <Link
                href="/blog/complete-guide-lucide-icons"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 hover:border-zinc-600 transition-all"
              >
                <h3 className="text-sm font-semibold text-white">Complete Guide to Lucide Icons</h3>
                <p className="text-xs text-zinc-400 mt-1">Installation, customization, accessibility, and best practices.</p>
              </Link>
              <Link
                href="/blog/lucide-vs-heroicons-vs-phosphor"
                className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 hover:border-zinc-600 transition-all"
              >
                <h3 className="text-sm font-semibold text-white">Lucide vs Heroicons vs Phosphor</h3>
                <p className="text-xs text-zinc-400 mt-1">Detailed comparison to help you choose the right icon library.</p>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* SEO Footer */}
      <Footer />
    </div>
  );
}
