"use client";

import React from "react";
import { Download, CheckSquare, X, Archive, Loader2 } from "lucide-react";

interface BatchBarProps {
  selectedCount: number;
  onExportZip: () => void;
  onSelectAllVisible: () => void;
  onClearSelection: () => void;
  isExporting: boolean;
  exportProgress: { done: number; total: number; name: string } | null;
}

export function BatchBar({
  selectedCount,
  onExportZip,
  onSelectAllVisible,
  onClearSelection,
  isExporting,
  exportProgress,
}: BatchBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 w-11/12 max-w-xl animate-in fade-in slide-in-from-bottom-5 duration-200">
      <div className="flex flex-col gap-2 rounded-2xl border border-zinc-700 bg-zinc-950/95 p-3 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-black">
              {selectedCount}
            </span>
            <span className="text-xs font-medium text-zinc-200">
              {selectedCount === 1 ? "icon selected" : "icons selected"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onSelectAllVisible}
              className="hidden sm:flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Select All</span>
            </button>

            <button
              onClick={onClearSelection}
              disabled={isExporting}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>

            <button
              onClick={onExportZip}
              disabled={isExporting}
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-black transition-all hover:bg-zinc-200 active:scale-95 disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Packaging...</span>
                </>
              ) : (
                <>
                  <Archive className="h-3.5 w-3.5" />
                  <span>Download .ZIP</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Progress indicator during bulk compile */}
        {isExporting && exportProgress && (
          <div className="mt-1 flex flex-col gap-1 border-t border-zinc-800/80 pt-2 text-[11px] text-zinc-400">
            <div className="flex justify-between">
              <span>Converting {exportProgress.name}...</span>
              <span className="font-mono">
                {exportProgress.done}/{exportProgress.total}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full bg-white transition-all duration-150"
                style={{
                  width: `${(exportProgress.done / exportProgress.total) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
