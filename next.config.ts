import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep page metadata in <head> for every client, not only known bots.
  // Dynamic pages with searchParams otherwise stream metadata at the end of
  // <body>, which Lighthouse and some crawlers do not associate with the page.
  htmlLimitedBots: /.*/i,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },
  async redirects() {
    return [
      // Embedded Studio is multi-workspace. /studio opens the Production
      // workspace by default; each workspace has its own stable basePath.
      { source: "/studio", destination: "/studio/production", permanent: false },
      // Legacy / convenience aliases keep internal navigation stable without
      // creating duplicate indexable pages.
      { source: "/plant-database", destination: "/plants", permanent: true },
      { source: "/inspiration", destination: "/scapes", permanent: true },
      { source: "/tools/size-calculator", destination: "/tools/terrarium-size-calculator", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(process.env.VERCEL_ENV === "preview"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
    ];
  },
};

export default nextConfig;
