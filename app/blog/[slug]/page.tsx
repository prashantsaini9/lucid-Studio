import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BLOG_POSTS } from "@/lib/blog-data";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { ArticleSchema, BreadcrumbSchema, FAQSchema } from "@/components/JsonLdSchema";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FAQSection } from "@/components/FAQSection";
import { Footer } from "@/components/Footer";
import { Calendar, Clock, User, Tag, ArrowLeft, ArrowRight } from "lucide-react";

// ── Generate static params for all blog posts ──
export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

// ── Dynamic Metadata ──
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: `${post.title} | LucideForge Blog`,
    description: post.description,
    keywords: post.tags,
    alternates: { canonical: canonicalUrl(`/blog/${slug}`) },
    openGraph: {
      title: post.title,
      description: post.description,
      url: canonicalUrl(`/blog/${slug}`),
      siteName: SITE_CONFIG.name,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: [post.author],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

// ── Simple markdown-like content renderer ──
function renderContent(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeContent = "";
  let codeLang = "";
  let inTable = false;
  let tableRows: string[][] = [];
  let key = 0;

  const processInlineMarkdown = (text: string): React.ReactNode => {
    // Handle inline code
    const parts = text.split(/`([^`]+)`/g);
    return parts.map((part, i) =>
      i % 2 === 1 ? (
        <code key={i} className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-300 text-[13px]">
          {part}
        </code>
      ) : (
        // Handle bold
        part.split(/\*\*([^*]+)\*\*/g).map((bp, j) =>
          j % 2 === 1 ? (
            <strong key={`${i}-${j}`} className="text-zinc-200 font-semibold">
              {bp}
            </strong>
          ) : (
            bp
          )
        )
      )
    );
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code blocks
    if (line.startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre key={key++} className="my-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300 overflow-x-auto">
            <code>{codeContent.trim()}</code>
          </pre>
        );
        codeContent = "";
        codeLang = "";
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent += line + "\n";
      continue;
    }

    // Table rows
    if (line.startsWith("|")) {
      const cells = line.split("|").filter((c) => c.trim()).map((c) => c.trim());
      if (cells.length > 0 && !cells.every((c) => /^[-:]+$/.test(c))) {
        if (!inTable) {
          inTable = true;
          tableRows = [];
        }
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      // End table
      elements.push(
        <div key={key++} className="my-4 overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr>
                {tableRows[0]?.map((cell, ci) => (
                  <th key={ci} className="border border-zinc-800 bg-zinc-900 px-3 py-2 text-left text-zinc-300 font-semibold">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.slice(1).map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border border-zinc-800 px-3 py-2 text-zinc-400">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      inTable = false;
    }

    // Empty lines
    if (!line.trim()) {
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={key++} className="text-lg font-bold text-white mt-8 mb-3">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={key++} className="text-xl font-bold text-white mt-10 mb-4 pb-2 border-b border-zinc-800">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("# ")) {
      elements.push(
        <h2 key={key++} className="text-2xl font-bold text-white mt-10 mb-4">
          {line.slice(2)}
        </h2>
      );
    } else if (line.startsWith("---")) {
      elements.push(<hr key={key++} className="my-8 border-zinc-800" />);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      elements.push(
        <li key={key++} className="text-sm text-zinc-400 leading-relaxed ml-4 list-disc mb-1">
          {processInlineMarkdown(line.slice(2))}
        </li>
      );
    } else if (/^\d+\.\s/.test(line)) {
      elements.push(
        <li key={key++} className="text-sm text-zinc-400 leading-relaxed ml-4 list-decimal mb-1">
          {processInlineMarkdown(line.replace(/^\d+\.\s/, ""))}
        </li>
      );
    } else {
      elements.push(
        <p key={key++} className="text-sm text-zinc-400 leading-relaxed mb-3">
          {processInlineMarkdown(line)}
        </p>
      );
    }
  }

  // Flush remaining table
  if (inTable && tableRows.length > 0) {
    elements.push(
      <div key={key++} className="my-4 overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              {tableRows[0]?.map((cell, ci) => (
                <th key={ci} className="border border-zinc-800 bg-zinc-900 px-3 py-2 text-left text-zinc-300 font-semibold">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableRows.slice(1).map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} className="border border-zinc-800 px-3 py-2 text-zinc-400">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return elements;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const relatedPosts = BLOG_POSTS.filter((p) => post.relatedSlugs.includes(p.slug));
  const breadcrumbItems = [
    { name: "Home", url: canonicalUrl("/") },
    { name: "Blog", url: canonicalUrl("/blog") },
    { name: post.title, url: canonicalUrl(`/blog/${slug}`) },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Schema Markup */}
      <ArticleSchema
        title={post.title}
        description={post.description}
        slug={slug}
        publishedAt={post.publishedAt}
        updatedAt={post.updatedAt}
        author={post.author}
        tags={post.tags}
        wordCount={post.wordCount}
      />
      <BreadcrumbSchema items={breadcrumbItems} />
      <FAQSchema faqs={post.faqs} />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: "Blog", href: "/blog" },
            { label: post.category, href: "/blog" },
            { label: post.title.length > 50 ? post.title.slice(0, 50) + "..." : post.title },
          ]}
        />

        {/* Article Header */}
        <header className="mt-6 mb-10">
          <div className="flex items-center gap-3 text-xs text-zinc-500 mb-4">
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
            {post.updatedAt && (
              <span className="text-zinc-600">
                Updated {new Date(post.updatedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-white leading-tight mb-4">
            {post.title}
          </h1>

          <p className="text-sm text-zinc-400 leading-relaxed mb-4">
            {post.description}
          </p>

          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {post.author}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {post.readTime} read
            </span>
            <span>{post.wordCount.toLocaleString()} words</span>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-0.5 text-[10px] text-zinc-500 bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5"
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
              </span>
            ))}
          </div>
        </header>

        {/* Article Body */}
        <article className="prose-custom">
          {renderContent(post.content)}
        </article>

        {/* FAQ Section */}
        <div className="mt-12">
          <FAQSection faqs={post.faqs} />
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-white mb-4">Related Articles</h2>
            <div className="space-y-3">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="block rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 hover:border-zinc-600 transition-all"
                >
                  <h3 className="text-sm font-semibold text-white mb-1">{rp.title}</h3>
                  <p className="text-xs text-zinc-400 line-clamp-1">{rp.description}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-zinc-800">
          <Link
            href="/blog"
            className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3 w-3" /> All Articles
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            Browse Icons <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
