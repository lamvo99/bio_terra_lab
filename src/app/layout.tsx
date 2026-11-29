import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

import { siteUrl } from "@/sanity/env";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BioTerraLab — Build a small world that lasts",
    template: "%s | BioTerraLab",
  },
  description:
    "Explore plants, materials, naturalistic designs and practical tools to create thriving miniature ecosystems.",
  applicationName: "BioTerraLab",
  authors: [{ name: "BioTerraLab Editorial Team" }],
  creator: "BioTerraLab",
  publisher: "BioTerraLab",
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    siteName: "BioTerraLab",
    locale: "en_US",
    url: siteUrl,
    title: "BioTerraLab — Build a small world that lasts",
    description:
      "Explore plants, materials, naturalistic designs and practical tools to create thriving miniature ecosystems.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BioTerraLab — Build a small world that lasts",
    description:
      "Plants, materials, naturalistic designs and practical tools for miniature ecosystems.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#173326",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('bioterralab:theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var v=t==='dark'||t==='light'?t:(d?'dark':'light');document.documentElement.dataset.theme=v;document.documentElement.style.colorScheme=v;}catch(e){}})();",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
