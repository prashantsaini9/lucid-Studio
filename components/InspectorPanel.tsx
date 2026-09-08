"use client";

import React, { useState } from "react";
import * as LucideIcons from "lucide-react";
import { 
  Download, 
  Copy, 
  Check, 
  Sparkles, 
  Sliders, 
  Palette, 
  Maximize2,
  FileCode,
  Code2
} from "lucide-react";
import { IconMeta } from "@/lib/icons-catalog";
import { ApiLinkModal } from "@/components/ApiLinkModal";

interface InspectorPanelProps {
  selectedIcon: IconMeta | null;
  strokeColor: string;
  setStrokeColor: (c: string) => void;
  strokeWidth: number;
  setStrokeWidth: (w: number) => void;
  selectedSizes: number[];
  setSelectedSizes: React.Dispatch<React.SetStateAction<number[]>>;
  bgMode: "dark" | "checker" | "light";
  setBgMode: (m: "dark" | "checker" | "light") => void;
  onDownloadIco: () => void;
  onDownloadPng: (size: number) => void;
  onCopySvg: () => void;
  isGenerating: boolean;
}

const AVAILABLE_SIZES = [16, 24, 32, 48, 64, 128, 256, 512];

const COLOR_PRESETS = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#000000" },
  { name: "Silver", hex: "#A1A1AA" },
  { name: "Teal", hex: "#14B8A6" },
  { name: "Cyan", hex: "#06B6D4" },
  { name: "Blue", hex: "#3B82F6" },
  { name: "Amber", hex: "#F59E0B" },
  { name: "Rose", hex: "#F43F5E" },
];

export function InspectorPanel({
  selectedIcon,
  strokeColor,
  setStrokeColor,
  strokeWidth,
  setStrokeWidth,
  selectedSizes,
  setSelectedSizes,
  bgMode,
  setBgMode,
  onDownloadIco,
  onDownloadPng,
  onCopySvg,
  isGenerating,
}: InspectorPanelProps) {
  const [copied, setCopied] = useState(false);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);

  if (!selectedIcon) {
    return (
      <aside className="w-full lg:w-96 shrink-0 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 flex flex-col items-center justify-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-500 mb-3">
          <Maximize2 className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold text-white">No Icon Selected</h3>
        <p className="mt-1 text-xs text-zinc-500 max-w-xs">
          Click any icon from the library to inspect, customize stroke & color, and export to Windows ICO.
        </p>
      </aside>
    );
  }

  // Dynamically resolve Lucide Icon component or custom SVG
  const IconComponent = (LucideIcons as any)[selectedIcon.name] || LucideIcons.HelpCircle;

  const handleCopy = () => {
    onCopySvg();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].sort((a, b) => a - b)
    );
  };

  const selectAllSizes = () => {
    setSelectedSizes(AVAILABLE_SIZES);
  };

  return (
    <aside className="w-full lg:w-96 shrink-0 flex flex-col gap-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 text-zinc-100 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500">
            {selectedIcon.category}
          </span>
          <h2 className="text-base font-bold text-white tracking-tight">
            {selectedIcon.label}
          </h2>
        </div>
        <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] font-mono text-zinc-400">
          {selectedIcon.kebab}.ico
        </span>
      </div>

      {/* Main Preview Box */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>Canvas Preview</span>
          {/* Contrast Mode Selector */}
          <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 p-0.5">
            <button
              onClick={() => setBgMode("dark")}
              className={`px-2 py-0.5 text-[11px] rounded transition-all ${
                bgMode === "dark" ? "bg-zinc-800 text-white font-medium shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => setBgMode("checker")}
              className={`px-2 py-0.5 text-[11px] rounded transition-all ${
                bgMode === "checker" ? "bg-zinc-800 text-white font-medium shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setBgMode("light")}
              className={`px-2 py-0.5 text-[11px] rounded transition-all ${
                bgMode === "light" ? "bg-zinc-800 text-white font-medium shadow-sm" : "text-zinc-400 hover:text-white"
              }`}
            >
              Light
            </button>
          </div>
        </div>

        <div
          className={`relative flex h-52 w-full items-center justify-center rounded-xl border border-zinc-800 transition-all overflow-hidden ${
            bgMode === "dark"
              ? "bg-zinc-950"
              : bgMode === "light"
              ? "bg-zinc-100"
              : "bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:16px_16px] bg-zinc-900"
          }`}
        >
          {selectedIcon.isCustom && selectedIcon.customSvg ? (
            <div
              className="h-28 w-28 [&>svg]:w-full [&>svg]:h-full"
              style={{ color: strokeColor }}
              dangerouslySetInnerHTML={{
                __html: selectedIcon.customSvg.replace(
                  /stroke="[^"]*"/g,
                  `stroke="${strokeColor}"`
                ),
              }}
            />
          ) : (
            <IconComponent
              size={112}
              color={strokeColor}
              strokeWidth={strokeWidth}
              className="transition-all duration-150 drop-shadow-md"
            />
          )}
        </div>
      </div>

      {/* Multi-Resolution Visualizer (Windows Icons Spec) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>Resolution Preview (Windows DPI)</span>
          <span className="text-[10px] text-zinc-500">16px • 32px • 48px</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-zinc-850 bg-zinc-900/60 p-3">
          {[16, 24, 32, 48].map((s) => (
            <div key={s} className="flex flex-col items-center gap-1.5">
              <div className="flex items-center justify-center bg-zinc-950/80 border border-zinc-800/80 rounded p-1.5 min-w-[36px] min-h-[36px]">
                {selectedIcon.isCustom && selectedIcon.customSvg ? (
                  <div
                    style={{ width: s, height: s, color: strokeColor }}
                    className="[&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{
                      __html: selectedIcon.customSvg.replace(
                        /stroke="[^"]*"/g,
                        `stroke="${strokeColor}"`
                      ),
                    }}
                  />
                ) : (
                  <IconComponent size={s} color={strokeColor} strokeWidth={strokeWidth} />
                )}
              </div>
              <span className="text-[10px] font-mono text-zinc-500">{s}px</span>
            </div>
          ))}
        </div>
      </div>

      {/* Color Customizer */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5" />
            <span>Icon Color</span>
          </div>
          <span className="font-mono text-xs text-zinc-300 uppercase">{strokeColor}</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              onClick={() => setStrokeColor(preset.hex)}
              style={{ backgroundColor: preset.hex }}
              className={`h-6 w-6 rounded-full border transition-all ${
                strokeColor.toLowerCase() === preset.hex.toLowerCase()
                  ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-950 scale-110 border-white"
                  : "border-zinc-700 opacity-85 hover:opacity-100"
              }`}
              title={preset.name}
            />
          ))}
          <input
            type="color"
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.target.value)}
            className="h-6 w-6 rounded-full cursor-pointer bg-transparent border-0 p-0"
            title="Custom Hex Color"
          />
        </div>
      </div>

      {/* Stroke Width Slider */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5" />
            <span>Stroke Width</span>
          </div>
          <span className="font-mono text-xs text-zinc-300">{strokeWidth}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="3"
          step="0.25"
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
          className="w-full accent-white h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* Multi-Size ICO Inclusions */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>Embedded ICO Sizes</span>
          <button
            onClick={selectAllSizes}
            className="text-[11px] text-zinc-400 hover:text-white transition-colors underline underline-offset-2"
          >
            Select All
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {AVAILABLE_SIZES.map((size) => {
            const isChecked = selectedSizes.includes(size);
            return (
              <button
                key={size}
                onClick={() => toggleSize(size)}
                className={`flex items-center justify-center rounded-lg border py-1.5 text-xs font-mono transition-all ${
                  isChecked
                    ? "border-zinc-600 bg-zinc-800 text-white font-medium"
                    : "border-zinc-850 bg-zinc-900/40 text-zinc-500 hover:border-zinc-700"
                }`}
              >
                {size}px
              </button>
            );
          })}
        </div>
      </div>

      {/* Export Action Buttons */}
      <div className="flex flex-col gap-2 pt-2 border-t border-zinc-900">
        <button
          onClick={onDownloadIco}
          disabled={isGenerating || selectedSizes.length === 0}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white font-semibold text-black transition-all hover:bg-zinc-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          <Download className="h-4 w-4" />
          <span>{isGenerating ? "Compiling ICO..." : "Download Multi-Res .ICO"}</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onDownloadPng(256)}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy SVG</span>
              </>
            )}
          </button>
        </div>

        {/* API & C++ Embed Links Button */}
        <button
          onClick={() => setIsApiModalOpen(true)}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-950/20 text-xs font-medium text-cyan-300 transition-all hover:border-cyan-500/60 hover:bg-cyan-900/30 hover:text-cyan-200"
        >
          <Code2 className="h-3.5 w-3.5 text-cyan-400" />
          <span>API & Embed Links (C++, Web, CDN)</span>
        </button>
      </div>

      {/* API Link & C++ Integration Modal */}
      {selectedIcon && (
        <ApiLinkModal
          isOpen={isApiModalOpen}
          onClose={() => setIsApiModalOpen(false)}
          icon={selectedIcon}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
        />
      )}
    </aside>
  );
}
