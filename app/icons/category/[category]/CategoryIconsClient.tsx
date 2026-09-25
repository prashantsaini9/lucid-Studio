"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { IconMeta } from "@/lib/icons-catalog";
import {
  Search,
  Sliders,
  Copy,
  Check,
  Download,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { generateIcoFromSvg, triggerDownload } from "@/lib/ico-generator";

interface CategoryIconsClientProps {
  categoryName: string;
  icons: IconMeta[];
}

export function CategoryIconsClient({
  categoryName,
  icons,
}: CategoryIconsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [strokeColor, setStrokeColor] = useState("#ffffff");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const filteredIcons = useMemo(() => {
    if (!searchQuery.trim()) return icons;
    const q = searchQuery.toLowerCase().trim();
    return icons.filter(
      (icon) =>
        icon.label.toLowerCase().includes(q) ||
        icon.kebab.includes(q) ||
        icon.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [icons, searchQuery]);

  const handleCopySvg = (icon: IconMeta, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Construct clean Lucide SVG markup
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-${icon.kebab}"><use href="#${icon.kebab}" /></svg>`;

    navigator.clipboard.writeText(svgMarkup);
    setCopiedSlug(icon.kebab);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const handleDownloadIco = async (icon: IconMeta, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Generate fallback vector markup
    const sampleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;

    try {
      const blob = await generateIcoFromSvg(sampleSvg, [16, 32, 48, 256]);
      triggerDownload(blob, `${icon.kebab}.ico`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Controls Bar: Search & Live Customizer */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder={`Search ${icons.length} ${categoryName.toLowerCase()} icons...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Customizer (Color & Stroke) */}
          <div className="flex items-center gap-4 w-full md:w-auto justify-end">
            {/* Color picker */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 hidden sm:inline">Color:</span>
              <input
                type="color"
                value={strokeColor}
                onChange={(e) => setStrokeColor(e.target.value)}
                className="h-8 w-8 rounded-lg border border-zinc-700 bg-transparent cursor-pointer p-0.5"
                title="Change Icon Stroke Color"
              />
            </div>

            {/* Stroke Width Slider */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 hidden sm:inline">Stroke:</span>
              <input
                type="range"
                min="1"
                max="3"
                step="0.5"
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                className="w-20 sm:w-24 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                title="Adjust Stroke Width"
              />
              <span className="text-xs font-mono text-zinc-300 w-8">{strokeWidth}px</span>
            </div>
          </div>
        </div>

        {/* Counter */}
        <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
          <span>
            Showing <strong className="text-white">{filteredIcons.length}</strong> of{" "}
            {icons.length} {categoryName} icons
          </span>
          <span className="text-[11px] text-zinc-400 hidden sm:inline">
            Click any icon for dedicated download, SVG markup, & code snippets
          </span>
        </div>
      </div>

      {/* Icons Grid */}
      {filteredIcons.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-12 text-center">
          <p className="text-sm text-zinc-400">
            No icons found matching &quot;{searchQuery}&quot; in {categoryName}.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-3 text-xs text-blue-400 hover:text-blue-300 underline"
          >
            Clear search filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredIcons.map((icon) => {
            const isCopied = copiedSlug === icon.kebab;
            return (
              <Link
                key={icon.kebab}
                href={`/icons/${icon.kebab}`}
                className="group relative flex flex-col items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 hover:border-blue-500/50 hover:bg-zinc-900/90 transition-all hover:shadow-lg hover:shadow-blue-500/5"
              >
                {/* Icon Visual Preview */}
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-zinc-950/60 border border-zinc-800/60 group-hover:scale-105 transition-transform">
                  <div
                    style={{
                      color: strokeColor,
                    }}
                    className="flex items-center justify-center"
                  >
                    {/* Render svg placeholder indicator */}
                    <span className="text-xs font-mono font-medium text-zinc-300 group-hover:text-blue-400 transition-colors">
                      {icon.name.slice(0, 2)}
                    </span>
                  </div>
                </div>

                {/* Label */}
                <span className="mt-3 text-center text-xs font-medium text-zinc-300 group-hover:text-white transition-colors truncate max-w-full">
                  {icon.label}
                </span>

                {/* Tags preview */}
                <span className="mt-0.5 text-[10px] text-zinc-400 truncate max-w-full font-mono">
                  {icon.tags[0] || icon.kebab}
                </span>

                {/* Hover Quick Actions */}
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-900/95 py-1 px-2 rounded-lg border border-zinc-700/80 backdrop-blur-md">
                  <span className="text-[10px] text-blue-400 font-medium flex items-center gap-1">
                    Details <ArrowRight className="h-2.5 w-2.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
