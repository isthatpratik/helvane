import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { SmoothScroll } from "./smooth-scroll";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "Helvane: React components for AI products", template: "%s · Helvane" },
  description:
    "React components for AI products and the sites that sell them: agent status, approvals, charts, motion and page sections. One file each, on shared tokens, in light and dark.",
  openGraph: {
    title: "Helvane",
    description: "React components for AI products and the sites that sell them.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf9f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0c0a" },
  ],
};

/**
 * Runs before first paint so the page never flashes the wrong theme. A stored choice wins;
 * otherwise the site follows the system setting. Kept tiny on purpose.
 */
const themeScript = `try{var t=localStorage.getItem("hv-theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static, first-paint theme script */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="title-4 fixed top-3 left-3 z-50 -translate-y-16 rounded-control bg-fg px-3 py-2 text-bg transition-transform duration-200 ease-standard focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Skip to content
        </a>
        {children}
        <SmoothScroll />
      </body>
    </html>
  );
}
