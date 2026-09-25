import type { MetadataRoute } from "next";
import { ICONS_CATALOG, CATEGORIES, type IconMeta } from "@/lib/icons-catalog";
import { SITE_CONFIG, canonicalUrl } from "@/lib/seo-config";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog-data";
import { COMPARISONS, type ComparisonData } from "@/lib/comparisons-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  // ── Core pages ──
  const corePages: MetadataRoute.Sitemap = [
    {
      url: canonicalUrl("/"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: canonicalUrl("/tools/svg-to-ico"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: canonicalUrl("/about"),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: canonicalUrl("/blog"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  // ── Individual icon pages (2,000+) ──
  const iconPages: MetadataRoute.Sitemap = ICONS_CATALOG.map((icon: IconMeta) => ({
    url: canonicalUrl(`/icons/${icon.kebab}`),
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // ── Category pages ──
  const categoryPages: MetadataRoute.Sitemap = CATEGORIES
    .filter((cat) => cat !== "All" && cat !== "Custom Uploads")
    .map((cat: string) => ({
      url: canonicalUrl(`/icons/category/${cat.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  // ── Blog posts ──
  const blogPages: MetadataRoute.Sitemap = BLOG_POSTS.map((post: BlogPost) => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.updatedAt || post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // ── Comparison pages ──
  const comparisonPages: MetadataRoute.Sitemap = COMPARISONS.map((comp: ComparisonData) => ({
    url: canonicalUrl(`/compare/${comp.slug}`),
    lastModified: new Date(comp.updatedAt || comp.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...corePages, ...categoryPages, ...comparisonPages, ...blogPages, ...iconPages];
}

