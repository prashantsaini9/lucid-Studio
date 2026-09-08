import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LucideForge — Professional SVG to Windows ICO Studio",
  description: "Free, client-side vector icon studio. Browse 2,000+ Lucide icons, import custom SVGs, customize stroke & colors, and generate multi-resolution Windows .ico files instantly.",
  keywords: ["ico converter", "lucide icons", "svg to ico", "windows icon generator", "multi-resolution ico", "favicon generator"],
  authors: [{ name: "LucideForge Studio" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-screen bg-black text-zinc-100 antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
