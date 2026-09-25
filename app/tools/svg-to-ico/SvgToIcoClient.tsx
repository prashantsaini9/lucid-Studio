"use client";

import { useState, useRef } from "react";
import {
  Upload,
  Download,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  generateIcoFromSvg,
  rasterizeSvgToPng,
  triggerDownload,
} from "@/lib/ico-generator";

const PRESET_SVGS: { label: string; svg: string }[] = [
  {
    label: "Settings",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
  },
  {
    label: "Zap",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>`,
  },
  {
    label: "Shield",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
  },
  {
    label: "Terminal",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>`,
  },
  {
    label: "Search",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  },
  {
    label: "Heart",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  },
];

const RESOLUTION_OPTIONS = [
  { size: 16, desc: "Favicon & Tray (16×16)", recommended: true },
  { size: 24, desc: "Taskbar 100% (24×24)", recommended: true },
  { size: 32, desc: "Retina Favicon & Desktop (32×32)", recommended: true },
  { size: 48, desc: "Explorer & Alt+Tab (48×48)", recommended: true },
  { size: 64, desc: "Explorer Large (64×64)", recommended: true },
  { size: 128, desc: "HiDPI & Dock (128×128)", recommended: true },
  { size: 256, desc: "Extra Large PNG frame (256×256)", recommended: true },
];

export function SvgToIcoClient() {
  const [svgContent, setSvgContent] = useState<string>(PRESET_SVGS[0].svg);
  const [iconName, setIconName] = useState<string>("settings");
  const [strokeColor, setStrokeColor] = useState<string>("#3b82f6");
  const [strokeWidth, setStrokeWidth] = useState<number>(2);
  const [previewBg, setPreviewBg] = useState<"dark" | "light" | "checker">("dark");
  const [selectedSizes, setSelectedSizes] = useState<number[]>([16, 32, 48, 64, 128, 256]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCustomizedSvg = (widthPx = 256, heightPx = 256) => {
    let svg = svgContent;
    if (svg.includes("stroke=")) {
      svg = svg.replace(/stroke="[^"]*"/g, `stroke="${strokeColor}"`);
    } else {
      svg = svg.replace("<svg", `<svg stroke="${strokeColor}"`);
    }
    if (svg.includes("stroke-width=")) {
      svg = svg.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
    } else {
      svg = svg.replace("<svg", `<svg stroke-width="${strokeWidth}"`);
    }
    return svg;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.match(/\.(svg|png|jpe?g|webp|ico)$/i) && !file.type.startsWith("image/")) {
      setStatusMessage("Please upload a valid image file (SVG, PNG, JPG, WebP, ICO).");
      return;
    }

    const name = file.name.replace(/\.(svg|png|jpe?g|webp|ico)$/i, "").toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    setIconName(name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (file.type === "image/svg+xml" || file.name.endsWith(".svg")) {
        if (result && result.includes("<svg")) {
          setSvgContent(result);
          setStatusMessage(`Loaded "${file.name}" successfully!`);
        } else {
          setStatusMessage("Invalid SVG content inside file.");
        }
      } else {
        const wrappedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><image href="${result}" x="0" y="0" width="256" height="256" preserveAspectRatio="xMidYMid meet" /></svg>`;
        setSvgContent(wrappedSvg);
        setStatusMessage(`Loaded "${file.name}" successfully!`);
      }
      setTimeout(() => setStatusMessage(null), 3000);
    };

    if (file.type === "image/svg+xml" || file.name.endsWith(".svg")) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const toggleSize = (size: number) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].sort((a, b) => a - b)
    );
  };

  const handleDownloadIco = async () => {
    if (selectedSizes.length === 0) {
      setStatusMessage("Please select at least one resolution.");
      return;
    }
    setIsProcessing(true);
    setStatusMessage("Compiling multi-resolution Windows ICO...");
    try {
      const finalSvg = getCustomizedSvg();
      const blob = await generateIcoFromSvg(finalSvg, selectedSizes);
      triggerDownload(blob, `${iconName || "icon"}.ico`);
      setStatusMessage(`Downloaded ${iconName || "icon"}.ico (${selectedSizes.length} resolutions)`);
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      console.error(err);
      setStatusMessage("Error generating ICO: " + (err?.message || "Unknown error"));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadPng = async (size = 256) => {
    setIsProcessing(true);
    try {
      const finalSvg = getCustomizedSvg();
      const pngBuffer = await rasterizeSvgToPng(finalSvg, size);
      const blob = new Blob([pngBuffer.buffer as ArrayBuffer], { type: "image/png" });
      triggerDownload(blob, `${iconName || "icon"}-${size}x${size}.png`);
      setStatusMessage(`Downloaded ${size}x${size} PNG!`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      console.error(err);
      setStatusMessage("Error rendering PNG: " + (err?.message || "Unknown error"));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopySvg = () => {
    const finalSvg = getCustomizedSvg();
    navigator.clipboard.writeText(finalSvg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full">
      {/* Interactive Tool Card */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column: Canvas Preview & Upload */}
          <div className="lg:w-1/2 flex flex-col items-center">
            {/* Main Preview Box */}
            <div
              className={`relative flex items-center justify-center w-full h-72 sm:h-80 rounded-2xl border border-zinc-700/60 transition-all overflow-hidden ${
                previewBg === "dark"
                  ? "bg-zinc-950 text-white"
                  : previewBg === "light"
                  ? "bg-white text-zinc-950"
                  : "bg-[radial-gradient(#333_1px,transparent_1px)] [background-size:12px_12px] bg-zinc-900 text-white"
              }`}
            >
              {/* Render Customized SVG */}
              <div
                className="w-36 h-36 flex items-center justify-center transition-transform hover:scale-105 duration-200"
                dangerouslySetInnerHTML={{
                  __html: getCustomizedSvg(),
                }}
              />

              {/* Background Style Switcher */}
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-zinc-900/90 border border-zinc-700/70 rounded-lg p-1 text-xs backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setPreviewBg("dark")}
                  className={`px-2 py-1 rounded transition-colors ${
                    previewBg === "dark" ? "bg-zinc-700 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewBg("light")}
                  className={`px-2 py-1 rounded transition-colors ${
                    previewBg === "light" ? "bg-zinc-700 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewBg("checker")}
                  className={`px-2 py-1 rounded transition-colors ${
                    previewBg === "checker" ? "bg-zinc-700 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Grid
                </button>
              </div>

              {/* Live Size Pill */}
              <span className="absolute bottom-3 left-3 text-[11px] font-mono text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded border border-zinc-800">
                Vector 24×24 · High-DPI Ready
              </span>
            </div>

            {/* Resolution Scaled Previews */}
            <div className="w-full mt-4 flex items-end justify-between gap-2 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-xs text-zinc-400 font-medium">Real-time Size Preview:</span>
              <div className="flex items-end gap-3">
                {[16, 24, 32, 48].map((s) => (
                  <div key={s} className="flex flex-col items-center gap-1">
                    <div
                      style={{ width: `${s}px`, height: `${s}px` }}
                      className="border border-zinc-700/50 rounded flex items-center justify-center overflow-hidden bg-zinc-900"
                      dangerouslySetInnerHTML={{
                        __html: getCustomizedSvg(s, s),
                      }}
                    />
                    <span className="text-[10px] text-zinc-400 font-mono">{s}px</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Presets and Upload Trigger */}
            <div className="w-full mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Select Preset Icon:
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
                >
                  <Upload className="h-3.5 w-3.5" /> Upload Image
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".svg,image/svg+xml,.png,image/png,.jpg,.jpeg,image/jpeg,.webp,image/webp,.ico,image/x-icon"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {PRESET_SVGS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    role="tab"
                    aria-selected={svgContent === preset.svg}
                    aria-label={`Select ${preset.label} icon preset`}
                    onClick={(e) => {
                      e.preventDefault();
                      setSvgContent(preset.svg);
                      setIconName(preset.label.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                    }}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-all ${
                      svgContent === preset.svg
                        ? "border-blue-500 bg-blue-500/10 text-white shadow-sm shadow-blue-500/20"
                        : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <div
                      className="w-5 h-5"
                      dangerouslySetInnerHTML={{ __html: preset.svg }}
                    />
                    <span className="text-[10px] truncate max-w-full font-medium">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Customization Controls & Downloads */}
          <div className="lg:w-1/2 flex flex-col justify-between">
            <div className="space-y-5">
              {/* Icon Name & Metadata */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Icon / Output Filename:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={iconName}
                    onChange={(e) => setIconName(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "-"))}
                    placeholder="my-icon-name"
                    className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span className="text-xs font-mono text-zinc-400 bg-zinc-800/80 px-2.5 py-2 rounded-xl border border-zinc-700">
                    .ico
                  </span>
                </div>
              </div>

              {/* Stroke Color Controls */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Stroke Color:
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="h-9 w-9 rounded-lg border border-zinc-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="w-28 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-mono text-white focus:border-blue-500 focus:outline-none"
                  />
                  {/* Preset swatches */}
                  <div className="flex items-center gap-1.5 ml-auto">
                    {["#ffffff", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setStrokeColor(c)}
                        style={{ backgroundColor: c }}
                        className={`h-5 w-5 rounded-full border transition-transform ${
                          strokeColor.toLowerCase() === c.toLowerCase()
                            ? "scale-125 border-white ring-2 ring-blue-500/50"
                            : "border-transparent opacity-80 hover:opacity-100"
                        }`}
                        title={c}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Stroke Width Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label className="font-semibold uppercase tracking-wider text-zinc-400">
                    Stroke Width:
                  </label>
                  <span className="font-mono text-blue-400 font-medium">{strokeWidth}px</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="3.5"
                  step="0.25"
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              {/* Multi-Resolution Checkboxes */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label className="font-semibold uppercase tracking-wider text-zinc-400">
                    Embedded ICO Resolutions:
                  </label>
                  <span className="text-[11px] text-zinc-400">
                    {selectedSizes.length} sizes bundled into 1 file
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {RESOLUTION_OPTIONS.map((opt) => (
                    <label
                      key={opt.size}
                      className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                        selectedSizes.includes(opt.size)
                          ? "border-blue-500/60 bg-blue-500/10 text-white"
                          : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedSizes.includes(opt.size)}
                        onChange={() => toggleSize(opt.size)}
                        className="rounded border-zinc-700 bg-zinc-900 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                      />
                      <span className="font-medium text-xs">{opt.desc}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons & Status */}
            <div className="mt-6 pt-5 border-t border-zinc-800/80 space-y-3">
              {statusMessage && (
                <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-300 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-blue-400" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {/* Primary Download Button */}
              <button
                type="button"
                onClick={handleDownloadIco}
                disabled={isProcessing || selectedSizes.length === 0}
                className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 transition-all"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Compiling ICO Binary...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Multi-Resolution .ICO ({selectedSizes.length} Sizes)</span>
                  </>
                )}
              </button>

              {/* Secondary Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPng(256)}
                  disabled={isProcessing}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all"
                >
                  <Download className="h-3.5 w-3.5" /> 256px PNG
                </button>
                <button
                  type="button"
                  onClick={handleCopySvg}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-green-400" />
                      <span className="text-green-400">Copied SVG</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Clean SVG
                    </>
                  )}
                </button>
              </div>

              {/* Privacy badge */}
              <p className="text-center text-[11px] text-zinc-400 flex items-center justify-center gap-1 pt-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                100% Client-Side In-Browser Conversion · No Server Upload · Zero Data Retention
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
