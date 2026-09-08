"use client";

import React from "react";
import { Layers, Upload, Sparkles, Keyboard } from "lucide-react";

interface NavbarProps {
  onOpenUpload: () => void;
  onOpenShortcuts: () => void;
  totalIcons: number;
}

export function Navbar({ onOpenUpload, onOpenShortcuts, totalIcons }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-700 text-white shadow-inner">
            <Layers className="h-5 w-5 text-zinc-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white tracking-tight text-base sm:text-lg">
                LucideForge
              </span>
              <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                Studio
              </span>
            </div>
            <p className="hidden text-xs text-zinc-400 sm:block">
              Minimalist SVG to Multi-Resolution Windows ICO Converter
            </p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400 md:flex">
            <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
            <span>{totalIcons.toLocaleString("en-US")} Icons Ready</span>
          </div>

          <button
            onClick={onOpenShortcuts}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 sm:px-3 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
            title="Keyboard Shortcuts (/)"
          >
            <Keyboard className="h-4 w-4" />
            <span className="hidden sm:inline">Shortcuts</span>
            <kbd className="hidden rounded border border-zinc-700 bg-zinc-950 px-1 py-0.5 text-[10px] text-zinc-400 sm:inline">
              /
            </kbd>
          </button>

          <button
            onClick={onOpenUpload}
            className="flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-xs font-semibold text-black transition-all hover:bg-zinc-200 shadow-sm"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import SVG</span>
          </button>
        </div>
      </div>
    </header>
  );
}
