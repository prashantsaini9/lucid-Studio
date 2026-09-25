"use client";

import React from "react";
import Link from "next/link";
import { Layers, Upload, Sparkles, Keyboard, Users } from "lucide-react";

interface NavbarProps {
  onOpenUpload: () => void;
  onOpenShortcuts: () => void;
  totalIcons: number;
}

export function Navbar({ onOpenUpload, onOpenShortcuts, totalIcons }: NavbarProps) {
  const [liveUsers, setLiveUsers] = React.useState<number>(1);

  React.useEffect(() => {
    // Get or create a unique session ID for this specific browser tab
    let sessionId = sessionStorage.getItem("lf_session");
    if (!sessionId) {
      sessionId = Math.random().toString(36).substring(2, 15);
      sessionStorage.setItem("lf_session", sessionId);
    }
    
    const pingLiveUsers = async () => {
      try {
        const res = await fetch("/api/live-users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();
        if (typeof data.liveCount === "number") {
          setLiveUsers(data.liveCount);
        }
      } catch (err) {
        console.error("Live count error:", err);
      }
    };

    pingLiveUsers(); // Initial ping
    const interval = setInterval(pingLiveUsers, 10000); // Ping every 10 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 gap-x-4 lg:gap-x-8">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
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
          </Link>
        </div>

        {/* Center Navigation Links (SEO & UX) */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-zinc-400">
          <Link href="/" className="hover:text-white transition-colors">
            Icons
          </Link>
          <Link href="/tools/svg-to-ico" className="hover:text-white transition-colors text-blue-400 font-semibold">
            SVG to ICO
          </Link>
          <Link href="/icons/category/interface" className="hover:text-white transition-colors">
            Categories
          </Link>
          <Link href="/blog" className="hover:text-white transition-colors">
            Guides & Blog
          </Link>
          <Link href="/compare/lucide-vs-heroicons" className="hover:text-white transition-colors">
            Compare
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div className="hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-400 xl:flex whitespace-nowrap flex-shrink-0">
            <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
            <span>{totalIcons.toLocaleString("en-US")} Icons Ready</span>
          </div>

          <button
            onClick={onOpenShortcuts}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 sm:px-3 text-xs font-medium text-zinc-300 transition-all hover:border-zinc-700 hover:bg-zinc-800 hover:text-white whitespace-nowrap flex-shrink-0"
            title="Keyboard Shortcuts (/)"
          >
            <Keyboard className="h-4 w-4" />
            <span className="hidden sm:inline">Shortcuts</span>
            <kbd className="hidden rounded border border-zinc-700 bg-zinc-950 px-1 py-0.5 text-[10px] text-zinc-400 sm:inline">
              /
            </kbd>
          </button>

          <div className="hidden items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-emerald-400 md:flex whitespace-nowrap flex-shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Users className="h-3 w-3 text-emerald-400/80" />
            <span className="font-medium tracking-wide">
              {Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(liveUsers)} Live {liveUsers === 1 ? 'User' : 'Users'}
            </span>
          </div>

          <button
            onClick={onOpenUpload}
            className="flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-xs font-semibold text-black transition-all hover:bg-zinc-200 shadow-sm whitespace-nowrap flex-shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import SVG</span>
          </button>
        </div>
      </div>
    </header>
  );
}
