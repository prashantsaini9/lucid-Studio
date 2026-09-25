"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  Copy,
  ExternalLink,
  Code2,
  Globe,
  Terminal,
  Layers,
  Settings2,
} from "lucide-react";
import { IconMeta } from "@/lib/icons-catalog";

interface ApiLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  icon: IconMeta;
  strokeColor: string;
  strokeWidth: number;
  size?: number;
}

export function ApiLinkModal({
  isOpen,
  onClose,
  icon,
  strokeColor,
  strokeWidth,
  size = 48,
}: ApiLinkModalProps) {
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [showEndpointSettings, setShowEndpointSettings] = useState(false);
  const [activeTab, setActiveTab] = useState<"cdn" | "cpp" | "web">("cdn");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<"checking" | "online" | "offline">("checking");
  const [latency, setLatency] = useState<number | null>(null);

  // Load saved API base URL or default to current domain (Reverse Proxy masks Render)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("lucid_api_base_url");
      if (saved) {
        setApiBaseUrl(saved);
      } else {
        setApiBaseUrl(window.location.origin);
      }
    }
  }, []);

  // Ping backend whenever apiBaseUrl changes or modal opens
  useEffect(() => {
    if (!isOpen || !apiBaseUrl) return;

    let isMounted = true;
    setConnectionStatus("checking");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const start = Date.now();

    fetch(`${apiBaseUrl}/ping`, { signal: controller.signal })
      .then((res) => {
        clearTimeout(timeoutId);
        if (res.ok && isMounted) {
          setLatency(Date.now() - start);
          setConnectionStatus("online");
        } else if (isMounted) {
          setConnectionStatus("offline");
        }
      })
      .catch(() => {
        clearTimeout(timeoutId);
        if (isMounted) {
          setConnectionStatus("offline");
        }
      });

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [apiBaseUrl, isOpen]);

  const handleBaseUrlChange = (val: string) => {
    const clean = val.trim().replace(/\/+$/, "");
    setApiBaseUrl(clean);
    if (typeof window !== "undefined") {
      localStorage.setItem("lucid_api_base_url", clean);
    }
  };

  if (!isOpen) return null;

  const cleanColor = strokeColor.replace("#", "");
  const svgUrl = `${apiBaseUrl}/api/v1/icons/${icon.kebab}.svg?color=${cleanColor}&size=${size}&strokeWidth=${strokeWidth}`;
  const pngUrl = `${apiBaseUrl}/api/v1/icons/${icon.kebab}.png?color=${cleanColor}&size=128`;
  const metaUrl = `${apiBaseUrl}/api/v1/icons/${icon.kebab}`;

  // Copy Helper
  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // C++ Snippets (100% In-Memory RAM Streaming - No files created on disk!)
  const cppQmlCode = `// Qt Quick / QML (1-Liner CDN Embed - Zero disk write!)
Image {
    source: "${svgUrl}"
    width: ${size}
    height: ${size}
}`;

  const cppQtCode = `// C++ Qt (100% in RAM - No file saved on disk!)
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QSvgRenderer>
#include <QUrl>

void Stream${icon.name}ToMemory(QObject* parent) {
    QNetworkAccessManager* manager = new QNetworkAccessManager(parent);
    QUrl url("${svgUrl}");
    
    QObject::connect(manager, &QNetworkAccessManager::finished, [](QNetworkReply* reply) {
        if (reply->error() == QNetworkReply::NoError) {
            // reply->readAll() holds the SVG in RAM memory. No disk write!
            QSvgRenderer* renderer = new QSvgRenderer(reply->readAll());
            // Render directly to QPainter, QLabel or OpenGL texture
        }
        reply->deleteLater();
    });
    manager->get(QNetworkRequest(url));
}`;

  const cppCurlCode = `// C++ libcurl (In-Memory RAM buffer - No file saved on disk!)
#include <iostream>
#include <string>
#include <curl/curl.h>

static size_t WriteCallback(void* contents, size_t size, size_t nmemb, void* userp) {
    ((std::string*)userp)->append((char*)contents, size * nmemb);
    return size * nmemb;
}

std::string Stream${icon.name}ToRAM() {
    CURL* curl = curl_easy_init();
    std::string ramBuffer;
    if (curl) {
        curl_easy_setopt(curl, CURLOPT_URL, "${svgUrl}");
        curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteCallback);
        curl_easy_setopt(curl, CURLOPT_WRITEDATA, &ramBuffer);
        curl_easy_setopt(curl, CURLOPT_USERAGENT, "LucidIconClient/1.0");
        curl_easy_perform(curl);
        curl_easy_cleanup(curl);
    }
    return ramBuffer; // SVG is in RAM memory. Pass directly to your graphics engine!
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl text-zinc-100 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-850">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-400">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                API & Embed Endpoints: <span className="font-mono text-cyan-400">{icon.name}</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Zero-authentication REST API & CDN link for C++, Web, and Mobile projects
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-850 bg-zinc-900/60 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* CDN Status Bar & Optional Custom Server Settings */}
        <div className="pt-3 pb-1">
          <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-zinc-850 bg-zinc-900/60 text-xs">
            <div className="flex items-center gap-2">
              {connectionStatus === "online" && (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-emerald-400 font-medium text-[11px]">
                    Edge CDN Active {latency ? `(${latency}ms)` : ""}
                  </span>
                </>
              )}
              {connectionStatus === "checking" && (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                  <span className="font-mono text-amber-400 text-[11px]">Connecting to Edge CDN...</span>
                </>
              )}
              {connectionStatus === "offline" && (
                <>
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span className="font-mono text-rose-400 text-[11px]">CDN Offline</span>
                </>
              )}
              <span className="text-zinc-500 font-mono text-[11px] hidden sm:inline truncate max-w-[200px]">
                • {apiBaseUrl ? apiBaseUrl.replace(/^https?:\/\//, "") : "Direct"}
              </span>
            </div>

            {/* Custom Server Toggle Button (Commented out) */}
            {/* <button
              onClick={() => setShowEndpointSettings(!showEndpointSettings)}
              className="flex items-center gap-1.5 text-[11px] text-zinc-400 hover:text-white transition-colors"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{showEndpointSettings ? "Hide Settings" : "Custom Server"}</span>
            </button> */}
          </div>

          {/* Collapsible Advanced Settings / Custom Endpoint Override (Commented out) */}
          {/* {showEndpointSettings && (
            <div className="mt-2.5 p-3 rounded-xl border border-zinc-800 bg-zinc-900/90 space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span className="flex items-center gap-1.5 font-medium text-zinc-300">
                  <Globe className="h-3.5 w-3.5 text-cyan-400" />
                  Custom Endpoint Override
                </span>
                <span className="text-[10px] text-zinc-500">
                  Optional (Leave default to use masked Edge CDN)
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={apiBaseUrl}
                  onChange={(e) => handleBaseUrlChange(e.target.value)}
                  placeholder="https://your-domain.com or https://your-api.onrender.com"
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-mono text-white placeholder-zinc-600 focus:border-cyan-500 focus:outline-none"
                />
                <button
                  onClick={() => {
                    const defaultOrigin = typeof window !== "undefined" ? window.location.origin : "";
                    handleBaseUrlChange(defaultOrigin);
                  }}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] text-zinc-400 hover:text-white transition-colors"
                >
                  Reset Default
                </button>
              </div>
            </div>
          )} */}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-zinc-850 py-3">
          <button
            onClick={() => setActiveTab("cdn")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "cdn"
                ? "border border-cyan-500/40 bg-cyan-950/30 text-cyan-300 font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Direct CDN Links
          </button>
          <button
            onClick={() => setActiveTab("cpp")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "cpp"
                ? "border border-cyan-500/40 bg-cyan-950/30 text-cyan-300 font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            C++ Integration
          </button>
          <button
            onClick={() => setActiveTab("web")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "web"
                ? "border border-cyan-500/40 bg-cyan-950/30 text-cyan-300 font-semibold"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Web & Flutter
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs">
          {activeTab === "cdn" && (
            <div className="space-y-4">
              {/* SVG Link */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-zinc-300 font-medium">
                  <span>Dynamic SVG CDN Endpoint</span>
                  <a
                    href={svgUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    <span>Test in browser</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/90 p-2.5">
                  <span className="flex-1 font-mono text-[11px] text-zinc-300 truncate select-all">
                    {svgUrl}
                  </span>
                  <button
                    onClick={() => copyToClipboard(svgUrl, "svg_url")}
                    className="flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1 text-zinc-200 transition-colors"
                  >
                    {copiedKey === "svg_url" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Embed directly in HTML <code className="text-zinc-400 font-mono">&lt;img src=&quot;...&quot; /&gt;</code> or CSS background without JavaScript.
                </p>
              </div>

              {/* PNG Link */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-zinc-300 font-medium">
                  <span>Dynamic PNG CDN Endpoint</span>
                  <a
                    href={pngUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    <span>Test in browser</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/90 p-2.5">
                  <span className="flex-1 font-mono text-[11px] text-zinc-300 truncate select-all">
                    {pngUrl}
                  </span>
                  <button
                    onClick={() => copyToClipboard(pngUrl, "png_url")}
                    className="flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1 text-zinc-200 transition-colors"
                  >
                    {copiedKey === "png_url" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Metadata JSON Link */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-zinc-300 font-medium">
                  <span>JSON Metadata & Code Generator Endpoint</span>
                  <a
                    href={metaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    <span>View JSON</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/90 p-2.5">
                  <span className="flex-1 font-mono text-[11px] text-zinc-300 truncate select-all">
                    {metaUrl}
                  </span>
                  <button
                    onClick={() => copyToClipboard(metaUrl, "meta_url")}
                    className="flex items-center gap-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-1 text-zinc-200 transition-colors"
                  >
                    {copiedKey === "meta_url" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400 font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "cpp" && (
            <div className="space-y-4">
              <div className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 text-[11px] text-emerald-300">
                ✨ <strong>Zero Disk I/O • 100% In-Memory Streaming:</strong> These snippets stream vector graphics directly into RAM / GPU texture memory without saving temporary files to disk, operating exactly like an edge CDN.
              </div>

              {/* Qt Quick / QML 1-liner */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-zinc-200">1. Qt Quick / QML (Direct 1-Liner CDN URL)</span>
                  <button
                    onClick={() => copyToClipboard(cppQmlCode, "cpp_qml")}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "cpp_qml" ? "Copied!" : "Copy Code"}
                  </button>
                </div>
                <pre className="p-3 rounded-xl border border-zinc-850 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                  {cppQmlCode}
                </pre>
              </div>

              {/* Qt C++ Memory Buffer */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-zinc-200">2. C++ Qt Widgets (Direct RAM Stream to QSvgRenderer)</span>
                  <button
                    onClick={() => copyToClipboard(cppQtCode, "cpp_qt")}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "cpp_qt" ? "Copied!" : "Copy Code"}
                  </button>
                </div>
                <pre className="p-3 rounded-xl border border-zinc-850 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto max-h-48">
                  {cppQtCode}
                </pre>
              </div>

              {/* libcurl In-Memory Buffer */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-zinc-200">3. C++ libcurl (In-Memory RAM Buffer)</span>
                  <button
                    onClick={() => copyToClipboard(cppCurlCode, "cpp_curl")}
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "cpp_curl" ? "Copied!" : "Copy Code"}
                  </button>
                </div>
                <pre className="p-3 rounded-xl border border-zinc-850 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto max-h-48">
                  {cppCurlCode}
                </pre>
              </div>
            </div>
          )}

          {activeTab === "web" && (
            <div className="space-y-4">
              {/* 1-Line Drop-in CDN Script */}
              <div className="space-y-1.5 p-3 rounded-xl border border-cyan-500/30 bg-cyan-950/20">
                <div className="flex items-center justify-between text-cyan-300 font-medium">
                  <span>1-Line Drop-in Web CDN (Like FontAwesome / Ionicons)</span>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `<script src="${apiBaseUrl}/cdn.js"></script>\n<lucid-icon name="${icon.kebab}" color="${strokeColor}" size="${size}"></lucid-icon>`,
                        "cdn_script"
                      )
                    }
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "cdn_script" ? "Copied!" : "Copy Snippet"}
                  </button>
                </div>
                <pre className="p-2.5 rounded-lg border border-zinc-800 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                  {`<script src="${apiBaseUrl}/cdn.js"></script>\n<lucid-icon name="${icon.kebab}" color="${strokeColor}" size="${size}"></lucid-icon>`}
                </pre>
              </div>

              {/* HTML image snippet */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-zinc-200 font-medium">
                  <span>HTML &lt;img&gt; Tag (Zero JS CDN)</span>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `<img src="${svgUrl}" width="${size}" height="${size}" alt="${icon.label}" />`,
                        "html_img"
                      )
                    }
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "html_img" ? "Copied!" : "Copy Snippet"}
                  </button>
                </div>
                <pre className="p-2.5 rounded-xl border border-zinc-850 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                  {`<img src="${svgUrl}" width="${size}" height="${size}" alt="${icon.label}" />`}
                </pre>
              </div>

              {/* React JSX */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-zinc-200 font-medium">
                  <span>React / Next.js Image</span>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `<img src="${svgUrl}" width={${size}} height={${size}} alt="${icon.label}" loading="lazy" />`,
                        "react_jsx"
                      )
                    }
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "react_jsx" ? "Copied!" : "Copy Snippet"}
                  </button>
                </div>
                <pre className="p-2.5 rounded-xl border border-zinc-850 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                  {`<img src="${svgUrl}" width={${size}} height={${size}} alt="${icon.label}" loading="lazy" />`}
                </pre>
              </div>

              {/* Flutter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-zinc-200 font-medium">
                  <span>Flutter (flutter_svg)</span>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        `SvgPicture.network('${svgUrl}', width: ${size}.0, height: ${size}.0);`,
                        "flutter_svg"
                      )
                    }
                    className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                  >
                    {copiedKey === "flutter_svg" ? "Copied!" : "Copy Snippet"}
                  </button>
                </div>
                <pre className="p-2.5 rounded-xl border border-zinc-850 bg-zinc-900/90 font-mono text-[11px] text-zinc-300 overflow-x-auto">
                  {`SvgPicture.network('${svgUrl}', width: ${size}.0, height: ${size}.0);`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-zinc-850 flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Zero Login required • Direct HTTP CDN</span>
          </div>
          <a
            href={`${apiBaseUrl}/docs`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
          >
            <span>Open Swagger Docs</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
