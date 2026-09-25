import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { COMPARISONS, ComparisonData } from "@/lib/comparisons-data";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQSection } from "@/components/FAQSection";
import { Footer } from "@/components/Footer";
import { BreadcrumbSchema, FAQSchema } from "@/components/JsonLdSchema";
import {
  Check,
  X,
  Minus,
  Sparkles,
  ArrowRight,
  Code2,
  Layers,
  Scale,
  Zap,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export function generateStaticParams() {
  return COMPARISONS.map((comp) => ({
    slug: comp.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const comp = COMPARISONS.find((c) => c.slug === slug);
  if (!comp) return { title: "Comparison Not Found" };

  const url = canonicalUrl(`/compare/${slug}`);

  return {
    title: comp.metaTitle,
    description: comp.metaDesc,
    keywords: [
      `${comp.slug.replace(/-/g, " ")}`,
      "lucide icons vs heroicons",
      "lucide vs feather",
      "best react icons 2026",
      "open source icon libraries",
      "icon comparison",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: comp.metaTitle,
      description: comp.metaDesc,
      url,
      siteName: SITE_CONFIG.name,
      type: "article",
      locale: SITE_CONFIG.locale,
    },
    twitter: {
      card: "summary_large_image",
      title: comp.metaTitle,
      description: comp.metaDesc,
    },
  };
}

export default async function ComparisonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const comp = COMPARISONS.find((c) => c.slug === slug);

  if (!comp) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between">
      {/* Schemas */}
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE_CONFIG.url },
          { name: "Compare", url: `${SITE_CONFIG.url}/#compare` },
          { name: comp.title, url: `${SITE_CONFIG.url}/compare/${slug}` },
        ]}
      />
      <FAQSchema faqs={comp.faqs} />

      <main className="mx-auto max-w-5xl px-4 pt-10 pb-20 sm:px-6 w-full">
        {/* Breadcrumb Navigation */}
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Compare", href: "/#compare" },
            { label: `${comp.targetCompetitor} vs Lucide` },
          ]}
        />

        {/* Hero Header */}
        <div className="mt-6 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-400 mb-4 backdrop-blur-sm">
            <Scale className="h-3.5 w-3.5" />
            <span>2026 Developer Benchmark & Head-to-Head Analysis</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {comp.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-400 leading-relaxed">
            {comp.summary}
          </p>
        </div>

        {/* Quick Matrix Table */}
        <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-400" /> Feature-by-Feature Matrix
            </h2>
            <span className="text-xs text-zinc-400">Updated September 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-zinc-950/80 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3">Feature</th>
                  <th className="px-4 py-3 text-blue-400">Lucide Icons</th>
                  <th className="px-4 py-3 text-zinc-300">{comp.targetCompetitor}</th>
                  <th className="px-4 py-3 text-center">Advantage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 font-sans">
                {comp.statsMatrix.map((row, i) => (
                  <tr key={i} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3.5 font-medium text-white">{row.feature}</td>
                    <td className="px-4 py-3.5 text-blue-300 font-mono text-xs sm:text-sm">
                      {row.lucide}
                    </td>
                    <td className="px-4 py-3.5 text-zinc-400 font-mono text-xs sm:text-sm">
                      {row.competitor}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {row.advantage === "lucide" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-400">
                          <Check className="h-3 w-3" /> Lucide
                        </span>
                      )}
                      {row.advantage === "competitor" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                          {comp.targetCompetitor}
                        </span>
                      )}
                      {row.advantage === "tie" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800/60 px-2 py-0.5 text-[11px] font-semibold text-zinc-400">
                          <Minus className="h-3 w-3" /> Parity
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Deep Technical Comparison Sections (3,000+ words) ── */}
        <article className="mt-16 space-y-14 text-zinc-300 leading-relaxed">
          {comp.contentSections.map((sec, i) => (
            <section key={i} className="space-y-5 border-t border-zinc-900 pt-10">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {sec.heading}
              </h2>
              {sec.body.map((p, pIdx) => (
                <p key={pIdx} className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                  {p}
                </p>
              ))}

              {sec.codeExample && (
                <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400 flex items-center gap-2">
                    <Code2 className="h-4 w-4" /> {sec.codeExample.title}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Lucide Code */}
                    <div className="rounded-xl border border-blue-500/30 bg-zinc-950 p-4">
                      <div className="text-xs font-semibold text-blue-400 mb-2 font-mono flex items-center justify-between">
                        <span>Lucide ({comp.lucidePackage})</span>
                        <span className="text-[10px] bg-blue-500/10 px-2 py-0.5 rounded text-blue-300">2,070+ icons</span>
                      </div>
                      <pre className="text-xs font-mono text-zinc-300 overflow-x-auto">
                        {sec.codeExample.lucideCode}
                      </pre>
                    </div>

                    {/* Competitor Code */}
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="text-xs font-semibold text-zinc-400 mb-2 font-mono flex items-center justify-between">
                        <span>{comp.targetCompetitor} ({comp.competitorPackage})</span>
                        <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">Curated</span>
                      </div>
                      <pre className="text-xs font-mono text-zinc-400 overflow-x-auto">
                        {sec.codeExample.competitorCode}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </section>
          ))}

          {/* Section: Frequently Asked Questions */}
          <section className="space-y-6 border-t border-zinc-900 pt-10">
            <h2 className="text-2xl font-bold text-white">
              Frequently Asked Questions: {comp.targetCompetitor} vs Lucide
            </h2>
            <FAQSection faqs={comp.faqs} />
          </section>

          {/* Next Steps & Internal Links CTA */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 space-y-6">
            <h3 className="text-xl font-bold text-white">
              Ready to Explore the Lucide Ecosystem?
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Explore our complete suite of developer tools, interactive catalog, and multi-resolution Windows ICO generator:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <Link
                href="/"
                className="group flex flex-col justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 hover:border-blue-500/50 hover:bg-zinc-900/80 transition-all"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                    Browse All 2,070+ Icons
                  </h4>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                    Interactive search, color picker, and real-time SVG previews.
                  </p>
                </div>
                <span className="mt-3 text-xs text-blue-400 font-medium flex items-center gap-1">
                  Catalog <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>

              <Link
                href="/tools/svg-to-ico"
                className="group flex flex-col justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 hover:border-blue-500/50 hover:bg-zinc-900/80 transition-all"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                    SVG to ICO Converter
                  </h4>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                    Convert any SVG into a multi-resolution Windows .ico file.
                  </p>
                </div>
                <span className="mt-3 text-xs text-blue-400 font-medium flex items-center gap-1">
                  Open Converter <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>

              <Link
                href="/blog/complete-guide-lucide-icons"
                className="group flex flex-col justify-between p-4 rounded-xl border border-zinc-800 bg-zinc-950/60 hover:border-blue-500/50 hover:bg-zinc-900/80 transition-all"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                    Lucide 2026 Guide
                  </h4>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                    Full framework setup, TypeScript patterns, and accessibility guidelines.
                  </p>
                </div>
                <span className="mt-3 text-xs text-blue-400 font-medium flex items-center gap-1">
                  Read Guide <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            </div>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
