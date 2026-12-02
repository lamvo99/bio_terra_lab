import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

import { Analytics } from "@/components/analytics/plausible";
import { siteUrl } from "@/sanity/env";

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BioTerraLab — Build a Terrarium That Lasts",
    template: "%s | BioTerraLab",
  },
  description:
    "Terrarium and paludarium guides, a measured plant database, substrate recipes and working planners for building a miniature ecosystem that lasts.",
  applicationName: "BioTerraLab",
  authors: [{ name: "BioTerraLab Editorial Team" }],
  creator: "BioTerraLab",
  publisher: "BioTerraLab",
  formatDetection: { telephone: false, address: false, email: false },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
  openGraph: {
    type: "website",
    siteName: "BioTerraLab",
    locale: "en_US",
    url: siteUrl,
    title: "BioTerraLab — Build a Terrarium That Lasts",
    description:
      "Terrarium and paludarium guides, a measured plant database, substrate recipes and working planners for building a miniature ecosystem that lasts.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BioTerraLab — Build a Terrarium That Lasts",
    description:
      "Terrarium and paludarium guides, a measured plant database, substrate recipes and working planners for building a miniature ecosystem that lasts.",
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
        <link rel="alternate" type="application/rss+xml" title="BioTerraLab RSS" href="/feed.xml" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('bioterralab:theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var v=t==='dark'||t==='light'?t:(d?'dark':'light');document.documentElement.dataset.theme=v;document.documentElement.style.colorScheme=v;}catch(e){}})();",
          }}
        />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
