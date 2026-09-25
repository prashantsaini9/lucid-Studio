"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import ReactDOMServer from "react-dom/server";
import * as LucideIcons from "lucide-react";
import { 
  Search, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  SlidersHorizontal, 
  Check, 
  Copy, 
  Download, 
  Layers, 
  UploadCloud,
  FolderOpen
} from "lucide-react";
import confetti from "canvas-confetti";

import { ICONS_CATALOG, CATEGORIES, IconMeta } from "@/lib/icons-catalog";
import { generateIcoFromSvg, rasterizeSvgToPng, triggerDownload } from "@/lib/ico-generator";
import { exportIconsAsZip } from "@/lib/zip-export";
import { Navbar } from "@/components/Navbar";
import { InspectorPanel } from "@/components/InspectorPanel";
import { CustomSvgModal } from "@/components/CustomSvgModal";
import { ShortcutsModal } from "@/components/ShortcutsModal";
import { BatchBar } from "@/components/BatchBar";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { SideAds } from "@/components/SideAds";
import { Footer } from "@/components/Footer";
import { FAQSchema, HowToSchema } from "@/components/JsonLdSchema";
import { FAQSection } from "@/components/FAQSection";

const ITEMS_PER_PAGE = 96;

export default function StudioPage() {
  const [mounted, setMounted] = useState(false);

  // Catalog and custom icons
  const [catalog, setCatalog] = useState<IconMeta[]>(ICONS_CATALOG);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState(1);

  // Inspector & Customization State
  const [activeIcon, setActiveIcon] = useState<IconMeta | null>(ICONS_CATALOG[0] || null);
  const [selectedIconNames, setSelectedIconNames] = useState<Set<string>>(new Set());
  const [strokeColor, setStrokeColor] = useState("#ffffff");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [selectedSizes, setSelectedSizes] = useState<number[]>([16, 24, 32, 48, 64, 128, 256]);
  const [bgMode, setBgMode] = useState<"dark" | "checker" | "light">("dark");

  // Status & Modals
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [zipProgress, setZipProgress] = useState<{ done: number; total: number; name: string } | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Toast Helper
  const showToast = (text: string, type: "success" | "error" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        if (searchQuery) setSearchQuery("");
        if (selectedIconNames.size > 0) setSelectedIconNames(new Set());
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
        if (document.activeElement?.tagName !== "INPUT") {
          e.preventDefault();
          selectAllVisible();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Filter and Search Logic
  const filteredIcons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((icon) => {
      // Category filter
      if (selectedCategory === "Custom Uploads") {
        if (!icon.isCustom) return false;
      } else if (selectedCategory !== "All" && icon.category !== selectedCategory) {
        return false;
      }

      // Search query filter
      if (!q) return true;
      if (icon.name.toLowerCase().includes(q)) return true;
      if (icon.label.toLowerCase().includes(q)) return true;
      if (icon.kebab.includes(q)) return true;
      if (icon.tags.some((t) => t.includes(q))) return true;
      return false;
    });
  }, [catalog, searchQuery, selectedCategory]);

  // Pagination slicing
  const totalPages = Math.ceil(filteredIcons.length / ITEMS_PER_PAGE) || 1;
  const paginatedIcons = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredIcons.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredIcons, currentPage]);

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  // Render SVG string for an icon
  const getSvgMarkup = (icon: IconMeta): string => {
    if (icon.isCustom && icon.customSvg) {
      let svg = icon.customSvg;
      if (svg.includes('stroke="')) {
        svg = svg.replace(/stroke="[^"]*"/g, `stroke="${strokeColor}"`);
      }
      if (svg.includes('stroke-width="')) {
        svg = svg.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
      }
      return svg;
    }

    const Component = (LucideIcons as any)[icon.name] || LucideIcons.HelpCircle;
    return ReactDOMServer.renderToStaticMarkup(
      React.createElement(Component, {
        color: strokeColor,
        strokeWidth: strokeWidth,
        size: 256,
      })
    );
  };

  // Single ICO Export
  const handleDownloadIco = async () => {
    if (!activeIcon) return;
    setIsGenerating(true);
    try {
      const svgString = getSvgMarkup(activeIcon);
      const icoBlob = await generateIcoFromSvg(svgString, selectedSizes);
      triggerDownload(icoBlob, `${activeIcon.kebab}.ico`);
      showToast(`Downloaded ${activeIcon.kebab}.ico (${selectedSizes.join(", ")}px)`);
      
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
        colors: ["#ffffff", "#a1a1aa", "#27272a"],
      });
    } catch (err: any) { console.error('Download Error:', err);
      showToast(err.message || "Failed to generate ICO", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  // Single PNG Export
  const handleDownloadPng = async (size = 256) => {
    if (!activeIcon) return;
    try {
      const svgString = getSvgMarkup(activeIcon);
      const pngBuffer = await rasterizeSvgToPng(svgString, size);
      const blob = new Blob([pngBuffer as unknown as BlobPart], { type: "image/png" });
      triggerDownload(blob, `${activeIcon.kebab}-${size}px.png`);
      showToast(`Downloaded ${activeIcon.kebab}-${size}px.png`);
    } catch (err: any) {
      showToast(err.message || "Failed to generate PNG", "error");
    }
  };

  // Copy SVG Code
  const handleCopySvg = async () => {
    if (!activeIcon) return;
    try {
      const svgString = getSvgMarkup(activeIcon);
      await navigator.clipboard.writeText(svgString);
      showToast("SVG markup copied to clipboard!");
    } catch (err) {
      showToast("Failed to copy to clipboard", "error");
    }
  };

  // Selection toggles
  const toggleIconSelection = (name: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedIconNames((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelectedIconNames((prev) => {
      const next = new Set(prev);
      paginatedIcons.forEach((icon) => next.add(icon.name));
      return next;
    });
    showToast(`Selected ${paginatedIcons.length} visible icons`);
  };

  const clearSelection = () => {
    setSelectedIconNames(new Set());
  };

  // Batch Export as ZIP
  const handleBatchExportZip = async () => {
    const selectedList = catalog.filter((i) => selectedIconNames.has(i.name));
    if (selectedList.length === 0) return;

    setIsExportingZip(true);
    setZipProgress({ done: 0, total: selectedList.length, name: "Initializing" });

    try {
      const svgMap: Record<string, string> = {};
      selectedList.forEach((icon) => {
        svgMap[icon.name] = getSvgMarkup(icon);
      });

      await exportIconsAsZip({
        icons: selectedList,
        svgMap,
        sizes: selectedSizes,
        onProgress: (done, total, name) => {
          setZipProgress({ done, total, name });
        },
      });

      showToast(`Exported ${selectedList.length} icons as ZIP!`);
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.7 },
      });
    } catch (err: any) {
      showToast(err.message || "Batch export failed", "error");
    } finally {
      setIsExportingZip(false);
      setZipProgress(null);
    }
  };

  // Add custom imported icons
  const handleAddCustomIcons = (newIcons: IconMeta[]) => {
    setCatalog((prev) => [...newIcons, ...prev]);
    setSelectedCategory("Custom Uploads");
    setActiveIcon(newIcons[0]);
    showToast(`Imported ${newIcons.length} custom SVG icon(s)!`);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-black text-zinc-100 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center animate-pulse">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-500 animate-ping" />
          </div>
          <p className="text-xs text-zinc-500 font-medium tracking-wide">Loading Lucid Studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col">
      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} />

      {/* Side Ad Banners — only visible on wide screens */}
      <SideAds />

      {/* Top Navigation */}
      <Navbar
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        totalIcons={catalog.length}
      />

      {/* Main Studio Area */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        {/* Left Column: Search, Categories & Grid */}
        <div className="flex flex-1 flex-col gap-5 min-w-0">
          {/* Search Bar & Controls */}
          <div className="flex flex-col gap-3 rounded-2xl border border-zinc-850 bg-zinc-950 p-4 shadow-sm">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 h-4 w-4 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 2,000+ icons (e.g., arrow, bell, cloud, user, settings, code)..."
                className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-900/80 pl-10 pr-10 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition-all ${
                      isActive
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "border border-zinc-850 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Stats & Grid Action Bar */}
          <div className="flex items-center justify-between px-1 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">
                {filteredIcons.length.toLocaleString()}
              </span>
              <span>icons found</span>
              {searchQuery && (
                <span className="text-zinc-500">for &quot;{searchQuery}&quot;</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={selectAllVisible}
                className="rounded px-2 py-1 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                Select Page
              </button>
              {selectedIconNames.size > 0 && (
                <button
                  onClick={clearSelection}
                  className="rounded px-2 py-1 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Clear ({selectedIconNames.size})
                </button>
              )}
            </div>
          </div>

          {/* Icon Grid */}
          {paginatedIcons.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40 p-12 text-center">
              <Search className="h-8 w-8 text-zinc-600 mb-3" />
              <h3 className="text-sm font-semibold text-white">No Icons Found</h3>
              <p className="mt-1 text-xs text-zinc-500">
                No icons matching &quot;{searchQuery}&quot;. Try another term or import a custom SVG.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8 gap-2.5">
              {paginatedIcons.map((icon) => {
                const isSelected = selectedIconNames.has(icon.name);
                const isActive = activeIcon?.name === icon.name;
                const Component = (LucideIcons as any)[icon.name] || LucideIcons.HelpCircle;

                return (
                  <div
                    key={icon.name}
                    onClick={() => setActiveIcon(icon)}
                    className={`group relative flex flex-col items-center justify-center rounded-xl border p-3.5 cursor-pointer transition-all duration-150 ${
                      isActive
                        ? "border-white bg-zinc-900 ring-1 ring-white/20 shadow-md"
                        : isSelected
                        ? "border-zinc-600 bg-zinc-900/80"
                        : "border-zinc-850 bg-zinc-950/80 hover:border-zinc-700 hover:bg-zinc-900/60"
                    }`}
                  >
                    {/* Multi-Select Checkbox */}
                    <button
                      onClick={(e) => toggleIconSelection(icon.name, e)}
                      className={`absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded transition-all ${
                        isSelected
                          ? "bg-white text-black opacity-100"
                          : "border border-zinc-700 opacity-0 group-hover:opacity-100 hover:border-zinc-500"
                      }`}
                      title="Select for batch export"
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </button>

                    {/* Icon Render Thumbnail */}
                    <div className="my-2 flex h-10 w-10 items-center justify-center transition-transform group-hover:scale-110">
                      {icon.isCustom && icon.customSvg ? (
                        <div
                          className="h-8 w-8 [&>svg]:w-full [&>svg]:h-full"
                          style={{ color: strokeColor }}
                          dangerouslySetInnerHTML={{
                            __html: icon.customSvg.replace(
                              /stroke="[^"]*"/g,
                              `stroke="${strokeColor}"`
                            ),
                          }}
                        />
                      ) : (
                        <Component
                          size={32}
                          color={strokeColor}
                          strokeWidth={strokeWidth}
                        />
                      )}
                    </div>

                    {/* Label */}
                    <span className="w-full truncate text-center text-[11px] font-medium text-zinc-300 group-hover:text-white transition-colors">
                      {icon.label}
                    </span>

                    {/* Hover Quick Actions */}
                    <div className="absolute inset-x-1 bottom-1 hidden rounded-lg bg-zinc-950/95 py-1 px-1.5 shadow-lg group-hover:flex items-center justify-around border border-zinc-800">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIcon(icon);
                          handleDownloadIco();
                        }}
                        className="rounded p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                        title="Download .ICO"
                      >
                        <Download className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIcon(icon);
                          handleCopySvg();
                        }}
                        className="rounded p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                        title="Copy SVG"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-zinc-900 pt-4 text-xs text-zinc-400">
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="flex h-8 items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="flex h-8 items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Studio Inspector Panel */}
        <InspectorPanel
          selectedIcon={activeIcon}
          strokeColor={strokeColor}
          setStrokeColor={setStrokeColor}
          strokeWidth={strokeWidth}
          setStrokeWidth={setStrokeWidth}
          selectedSizes={selectedSizes}
          setSelectedSizes={setSelectedSizes}
          bgMode={bgMode}
          setBgMode={setBgMode}
          onDownloadIco={handleDownloadIco}
          onDownloadPng={handleDownloadPng}
          onCopySvg={handleCopySvg}
          isGenerating={isGenerating}
        />
      </main>

      {/* Floating Batch Export Bar */}
      <BatchBar
        selectedCount={selectedIconNames.size}
        onExportZip={handleBatchExportZip}
        onSelectAllVisible={selectAllVisible}
        onClearSelection={clearSelection}
        isExporting={isExportingZip}
        exportProgress={zipProgress}
      />

      {/* Modals */}
      <CustomSvgModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddCustomIcons={handleAddCustomIcons}
      />

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {/* ── SEO Content Section (crawlable text for Google) ── */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="prose prose-invert max-w-4xl mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            The Ultimate Library for Lucid Icons, React Icons, and Free Vector Icons
          </h2>
          <p className="text-zinc-400 leading-relaxed mb-4">
            Whether you are searching for <strong>lucid icons</strong>, high-quality <strong>react icons</strong>, or just clean, beautiful <strong>free icons</strong> for your next web project, LucideForge Studio is the ultimate open-source resource. Featuring a curated collection of over 2,070 meticulously designed <strong>vector icons</strong> (the complete <strong>Lucide icons</strong> catalog), this tool allows developers and designers to instantly search, customize stroke widths, modify colors, and export exactly what they need.
          </p>
          <p className="text-zinc-400 leading-relaxed">
            Stop relying on scattered icon packs. With our built-in <strong>SVG to ICO converter</strong>, you can take any of these premium <strong>lucid react icons</strong> (or upload your own SVG/PNG files) and instantly generate multi-resolution Windows icon files right in your browser. From crafting web interfaces to building native desktop applications, you get the absolute best <strong>open source icons</strong> with zero server uploads and 100% privacy.
          </p>
        </div>
        {/* Schema Markup for FAQs */}
        <FAQSchema
          faqs={[
            { question: "What is LucideForge Studio?", answer: "LucideForge Studio is a free, open-source web application for browsing 2,070+ Lucide icons, customizing stroke colors and widths, and exporting icons as SVG, PNG, or multi-resolution Windows ICO files. All processing happens client-side in your browser — no server upload required." },
            { question: "How do I convert SVG to ICO?", answer: "Select any icon from the 2,070+ Lucide catalog (or import your own SVG), customize the appearance, choose ICO resolutions (16px to 256px), and click Download .ICO. The entire conversion happens in your browser — free, instant, and private." },
            { question: "Is LucideForge free?", answer: "Yes, 100% free and open-source. No sign-up, no watermarks, no usage limits. The Lucide icons are MIT-licensed for both personal and commercial use." },
            { question: "What icon formats can I export?", answer: "LucideForge supports three export formats: SVG (copy raw markup), PNG (any resolution up to 512px), and ICO (multi-resolution Windows icon with selectable sizes from 16px to 256px). You can also batch-export multiple icons as a ZIP file." },
            { question: "How many icons does LucideForge have?", answer: "LucideForge includes the complete Lucide icon library with over 2,070 icons organized into 8 categories: Interface, Navigation, Media, Dev & System, Communication, Commerce, Symbols, and Custom Uploads. New icons are added with each Lucide library update." },
            { question: "Does LucideForge upload my files?", answer: "No. All processing — including SVG rendering, ICO generation, and PNG conversion — happens entirely in your browser using client-side JavaScript and the Canvas API. Your icons and custom SVGs are never transmitted to any server." },
          ]}
        />
        <HowToSchema
          name="How to Convert SVG Icons to Windows ICO with LucideForge"
          description="Convert any SVG icon to a multi-resolution Windows ICO file using LucideForge Studio — free, instant, and client-side."
          steps={[
            { name: "Browse or import an icon", text: "Search the 2,070+ Lucide icon catalog or click Import SVG to upload your own custom SVG file." },
            { name: "Customize the icon", text: "Adjust stroke color, stroke width, and preview the icon on dark, light, or checkerboard backgrounds." },
            { name: "Select ICO resolutions", text: "Choose which sizes to embed: 16px, 24px, 32px, 48px, 64px, 128px, or 256px. More sizes = better Windows compatibility." },
            { name: "Download the ICO file", text: "Click Download .ICO. The file is generated instantly in your browser and saved to your downloads folder." },
          ]}
          totalTime="PT2M"
        />

        {/* FAQ Accordion */}
        <FAQSection
          title="Frequently Asked Questions"
          faqs={[
            { question: "What is LucideForge Studio?", answer: "LucideForge Studio is a free, open-source web application for browsing 2,070+ lucid icons, customizing stroke colors and widths, and exporting vector icons as SVG, PNG, or multi-resolution Windows ICO files. All processing happens client-side in your browser." },
            { question: "How do I convert SVG to ICO?", answer: "Select any icon from the 2,070+ lucid react icons catalog (or import your own SVG/PNG), customize the appearance, choose ICO resolutions (16px to 256px), and click Download .ICO. The entire conversion happens in your browser." },
            { question: "Are these free icons?", answer: "Yes, 100% free icons and open-source. No sign-up, no watermarks, no usage limits. The lucide icons are MIT-licensed for both personal and commercial use." },
            { question: "What icon formats can I export?", answer: "LucideForge supports three export formats: SVG (copy raw markup), PNG (any resolution up to 512px), and ICO (multi-resolution Windows icon with selectable sizes from 16px to 256px). You can also batch-export multiple react icons as a ZIP file." },
            { question: "How many icons does LucideForge have?", answer: "LucideForge includes the complete lucid icons library with over 2,070 vector icons organized into 8 categories: Interface, Navigation, Media, Dev & System, Communication, Commerce, Symbols, and Custom Uploads." },
            { question: "Does LucideForge upload my files?", answer: "No. All processing happens entirely in your browser using client-side JavaScript. Your custom vector icons are never transmitted to any server." },
          ]}
        />
      </section>

      {/* SEO Footer with internal links */}
      <Footer />
    </div>
  );
}
