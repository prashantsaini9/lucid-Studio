"use client";

import React, { useState, useRef } from "react";
import { X, UploadCloud, FileCheck, AlertCircle } from "lucide-react";
import { IconMeta } from "@/lib/icons-catalog";

interface CustomSvgModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomIcons: (icons: IconMeta[]) => void;
}

export function CustomSvgModal({ isOpen, onClose, onAddCustomIcons }: CustomSvgModalProps) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setSuccessCount(null);

    const validIcons: IconMeta[] = [];
    const promises: Promise<void>[] = [];

    Array.from(files).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isSvg = ext === 'svg';
      const isRaster = ['png', 'jpg', 'jpeg', 'webp', 'ico'].includes(ext);

      if (!isSvg && !isRaster) return;

      const p = new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          let content = e.target?.result as string;
          
          if (isRaster && content) {
            content = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256"><image href="${content}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" /></svg>`;
          }

          if (content && content.includes("<svg")) {
            const rawName = file.name.replace(/\.(svg|png|jpg|jpeg|webp|ico)$/i, "").replace(/[^a-zA-Z0-9_-]/g, " ");
            const formatted = rawName
              .split(/[-_\s]+/)
              .filter(Boolean)
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join("");

            validIcons.push({
              name: formatted || "CustomIcon",
              label: rawName.trim() || "Custom Icon",
              kebab: rawName.trim().toLowerCase().replace(/\s+/g, "-"),
              category: "Custom Uploads",
              tags: ["custom", "imported", rawName.toLowerCase(), ext],
              isCustom: true,
              customSvg: content,
            });
          }
          resolve();
        };

        if (isSvg) {
          reader.readAsText(file);
        } else {
          reader.readAsDataURL(file);
        }
      });
      promises.push(p);
    });

    Promise.all(promises).then(() => {
      if (validIcons.length > 0) {
        onAddCustomIcons(validIcons);
        setSuccessCount(validIcons.length);
        setTimeout(() => {
          onClose();
          setSuccessCount(null);
        }, 1200);
      } else {
        setError("No valid SVG or image files found.");
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-semibold text-white">Import Custom Icons</h3>
            <p className="text-xs text-zinc-400">Add local SVG, PNG, WebP or JPG files to convert and customize.</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-6 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
            dragOver
              ? "border-white bg-zinc-900"
              : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/80"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".svg,.png,.jpg,.jpeg,.webp,.ico"
            className="hidden"
            onChange={(e) => processFiles(e.target.files)}
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 mb-3">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="text-sm font-medium text-white">
            Click to browse or drag & drop SVG / Image files
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Supports multiple SVG, PNG, JPG, WebP, ICO files at once

          </p>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-900/50 bg-red-950/40 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successCount !== null && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-900/50 bg-emerald-950/40 p-3 text-xs text-emerald-300">
            <FileCheck className="h-4 w-4 shrink-0" />
            <span>Successfully imported {successCount} custom icon(s)!</span>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
