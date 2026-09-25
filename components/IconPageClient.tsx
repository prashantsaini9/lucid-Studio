"use client";

import React, { useState, useRef } from "react";
import * as LucideIcons from "lucide-react";
import { Download, Copy, Check, ImageIcon } from "lucide-react";
import { generateIcoFromSvg, rasterizeSvgToPng, triggerDownload } from "@/lib/ico-generator";

export interface IconPageClientProps {
  iconName: string;
  iconLabel: string;
  iconKebab: string;
  iconCategory: string;
  iconTags: string[];
  isCustom?: boolean;
  customSvg?: string;
}

export function IconPageClient({
  iconName,
  iconLabel,
  iconKebab,
  iconCategory,
  iconTags,
  isCustom,
  customSvg,
}: IconPageClientProps) {
  const [strokeColor, setStrokeColor] = useState("#ffffff");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [copyState, setCopyState] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const iconWrapperRef = useRef<HTMLDivElement>(null);

  const Component = (LucideIcons as any)[iconName] || LucideIcons.HelpCircle;

  const getSvgMarkup = (): string => {
    if (isCustom && customSvg) {
      let svg = customSvg;
      if (svg.includes('stroke="')) svg = svg.replace(/stroke="[^"]*"/g, `stroke="${strokeColor}"`);
      if (svg.includes('stroke-width="')) svg = svg.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
      return svg;
    }

    // Extract rendered SVG directly from DOM wrapper
    const svgEl = iconWrapperRef.current?.querySelector("svg");
    if (svgEl) {
      return svgEl.outerHTML;
    }

    // Clean SVG fallback
    return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-${iconKebab}"><use href="#${iconKebab}" /></svg>`;
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(getSvgMarkup());
      setCopyState("svg");
      setTimeout(() => setCopyState(null), 2000);
    } catch {}
  };

  const handleDownloadIco = async () => {
    setIsGenerating(true);
    try {
      const svgString = getSvgMarkup();
      const sizes = [16, 24, 32, 48, 64, 128, 256];
      const icoBlob = await generateIcoFromSvg(svgString, sizes);
      triggerDownload(icoBlob, `${iconKebab}.ico`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPng = async (size = 256) => {
    try {
      const svgString = getSvgMarkup();
      const pngBuffer = await rasterizeSvgToPng(svgString, size);
      const blob = new Blob([pngBuffer as unknown as BlobPart], { type: "image/png" });
      triggerDownload(blob, `${iconKebab}-${size}px.png`);
    } catch (err) {
      console.error(err);
    }
  };

  const COLORS = ["#ffffff", "#a1a1aa", "#3b82f6", "#22c55e", "#eab308", "#ef4444", "#a855f7", "#ec4899", "#09090b"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Icon Preview */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-8 flex flex-col items-center justify-center min-h-[320px]">
        <div
          ref={iconWrapperRef}
          className="mb-6 flex h-40 w-40 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/60"
        >
          <Component size={96} color={strokeColor} strokeWidth={strokeWidth} />
        </div>
        <p className="text-sm text-zinc-400">
          <code className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">{iconName}</code>
        </p>
        <p className="text-xs text-zinc-500 mt-1">
          {iconCategory} • {iconTags.join(", ")}
        </p>
      </div>

      {/* Customization Panel */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-6 space-y-6">
        {/* Color Picker */}
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-2 block">Stroke Color</label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setStrokeColor(c)}
                className={`h-7 w-7 rounded-full border-2 transition-all ${
                  strokeColor === c ? "border-white scale-110" : "border-zinc-700 hover:border-zinc-500"
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Stroke Width */}
        <div>
          <label className="text-xs font-semibold text-zinc-300 mb-2 flex items-center justify-between">
            <span>Stroke Width</span>
            <span className="text-zinc-500">{strokeWidth}px</span>
          </label>
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.25"
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
            className="w-full accent-white"
          />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={handleDownloadIco}
            disabled={isGenerating}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white text-black py-3 text-sm font-semibold hover:bg-zinc-200 disabled:opacity-50 transition-all"
          >
            <Download className="h-4 w-4" />
            {isGenerating ? "Generating..." : "Download .ICO (All Sizes)"}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDownloadPng(256)}
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              PNG (256px)
            </button>
            <button
              type="button"
              onClick={handleCopySvg}
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all"
            >
              {copyState === "svg" ? (
                <><Check className="h-3.5 w-3.5 text-green-400" /> Copied!</>
              ) : (
                <><Copy className="h-3.5 w-3.5" /> Copy SVG</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
