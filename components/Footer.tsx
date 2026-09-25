import Link from "next/link";
import { CATEGORIES } from "@/lib/icons-catalog";
import { SITE_CONFIG } from "@/lib/seo-config";
import { Layers, Code2, ExternalLink } from "lucide-react";

const POPULAR_ICONS = [
  "arrow-right", "settings", "search", "heart", "star", "user",
  "home", "menu", "check", "x", "plus", "mail", "bell", "lock",
  "download", "upload", "edit", "trash", "eye", "code",
];

const TOOL_LINKS = [
  { label: "SVG to ICO Converter", href: "/tools/svg-to-ico" },
  { label: "Icon Search", href: "/#search" },
  { label: "Batch Export", href: "/#batch" },
  { label: "Custom SVG Import", href: "/#import" },
];

export function Footer() {
  const categories = CATEGORIES.filter(
    (c) => c !== "All" && c !== "Custom Uploads"
  );

  return (
    <footer className="mt-16 border-t border-zinc-900 bg-zinc-950/80">
      {/* Main Footer Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-700">
                <Layers className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold text-white">LucideForge</span>
            </Link>
            <p className="mt-3 text-xs text-zinc-400 leading-relaxed max-w-xs">
              Free, open-source icon studio. Browse 2,000+ Lucide icons,
              customize, and export as SVG, PNG, or multi-resolution Windows
              ICO files — entirely in your browser.
            </p>
          </div>

          {/* Icon Categories */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Categories
            </h3>
            <ul className="space-y-1.5">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/icons/category/${cat.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}`}
                    className="text-xs text-zinc-400 hover:text-white transition-colors"
                  >
                    {cat} Icons
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Icons */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Popular Icons
            </h3>
            <ul className="space-y-1.5">
              {POPULAR_ICONS.slice(0, 10).map((icon) => (
                <li key={icon}>
                  <Link
                    href={`/icons/${icon}`}
                    className="text-xs text-zinc-400 hover:text-white transition-colors capitalize"
                  >
                    {icon.replace(/-/g, " ")} Icon
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Tools
            </h3>
            <ul className="space-y-1.5">
              {TOOL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs text-zinc-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3 mt-6">
              Resources
            </h3>
            <ul className="space-y-1.5">
              <li>
                <Link href="/blog" className="text-xs text-zinc-400 hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-xs text-zinc-400 hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/compare/lucide-vs-heroicons" className="text-xs text-zinc-400 hover:text-white transition-colors">
                  Lucide vs Heroicons
                </Link>
              </li>
              <li>
                <Link href="/compare/lucide-vs-feather" className="text-xs text-zinc-400 hover:text-white transition-colors">
                  Lucide vs Feather
                </Link>
              </li>
              <li>
                <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1">
                  Lucide.dev <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* More Popular Icons */}
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              More Icons
            </h3>
            <ul className="space-y-1.5">
              {POPULAR_ICONS.slice(10, 20).map((icon) => (
                <li key={icon}>
                  <Link
                    href={`/icons/${icon}`}
                    className="text-xs text-zinc-400 hover:text-white transition-colors capitalize"
                  >
                    {icon.replace(/-/g, " ")} Icon
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-zinc-500">
            © {new Date().getFullYear()} {SITE_CONFIG.name}. Built with Lucide
            Icons (MIT License). All icons are open-source.
          </p>
          <div className="flex items-center gap-4">
            <a
              href={SITE_CONFIG.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-500 hover:text-white transition-colors"
              aria-label="GitHub"
            >
              <Code2 className="h-4 w-4" />
            </a>
            {/* Sitemap link hidden from UI — search engine bots discover sitemap via robots.txt */}
            {/* <Link href="/sitemap.xml" className="text-[11px] text-zinc-600 hover:text-zinc-400 transition-colors">
              Sitemap
            </Link> */}
          </div>
        </div>
      </div>
    </footer>
  );
}
