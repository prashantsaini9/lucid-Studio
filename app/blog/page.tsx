import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_POSTS } from "@/lib/blog-data";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Calendar, Clock, Tag, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — Lucide Icons Guides, Tutorials & Comparisons | LucideForge",
  description:
    "In-depth guides, tutorials, and comparisons about Lucide icons, SVG to ICO conversion, icon library selection, React/Next.js integration, and web development best practices. Expert content updated for 2026.",
  alternates: { canonical: canonicalUrl("/blog") },
  openGraph: {
    title: "LucideForge Blog — Icon Guides & Tutorials",
    description: "Expert guides on Lucide icons, SVG conversion, and web development.",
    url: canonicalUrl("/blog"),
    siteName: SITE_CONFIG.name,
    type: "website",
  },
};

export default function BlogListPage() {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: "Blog" }]} />

        <h1 className="text-3xl font-bold text-white mt-4 mb-2">
          LucideForge Blog
        </h1>
        <p className="text-sm text-zinc-400 mb-10 max-w-2xl leading-relaxed">
          In-depth guides, tutorials, and comparisons about Lucide icons, SVG-to-ICO conversion,
          icon library selection, and modern web development. Written by developers, for developers.
        </p>

        {/* Blog Post Cards */}
        <div className="space-y-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6 hover:border-zinc-700 hover:bg-zinc-900/40 transition-all"
            >
              <div className="flex items-center gap-3 text-xs text-zinc-500 mb-3">
                <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                  {post.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.readTime}
                </span>
              </div>

              <Link href={`/blog/${post.slug}`}>
                <h2 className="text-lg font-bold text-white group-hover:text-zinc-200 transition-colors mb-2">
                  {post.title}
                </h2>
              </Link>

              <p className="text-sm text-zinc-400 leading-relaxed mb-4 line-clamp-2">
                {post.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-0.5 text-[10px] text-zinc-500 bg-zinc-900 rounded px-1.5 py-0.5"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/blog/${post.slug}`}
                  className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  Read article <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Internal Links */}
        <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-6">
          <h2 className="text-sm font-bold text-white mb-3">Explore More</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className="text-xs text-zinc-400 hover:text-white bg-zinc-900 rounded-lg px-3 py-1.5 transition-colors">Browse All Icons</Link>
            <Link href="/tools/svg-to-ico" className="text-xs text-zinc-400 hover:text-white bg-zinc-900 rounded-lg px-3 py-1.5 transition-colors">SVG to ICO Converter</Link>
            <Link href="/about" className="text-xs text-zinc-400 hover:text-white bg-zinc-900 rounded-lg px-3 py-1.5 transition-colors">About LucideForge</Link>
            <Link href="/icons/settings" className="text-xs text-zinc-400 hover:text-white bg-zinc-900 rounded-lg px-3 py-1.5 transition-colors">Settings Icon</Link>
            <Link href="/icons/search" className="text-xs text-zinc-400 hover:text-white bg-zinc-900 rounded-lg px-3 py-1.5 transition-colors">Search Icon</Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
