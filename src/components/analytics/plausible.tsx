import Script from "next/script";

/**
 * Privacy-friendly aggregate analytics. Nothing is loaded unless the operator
 * sets NEXT_PUBLIC_PLAUSIBLE_DOMAIN in the deployment environment.
 */
export function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim();
  if (!domain) return null;
  const src = process.env.NEXT_PUBLIC_PLAUSIBLE_SCRIPT_URL?.trim() || "https://plausible.io/js/script.js";

  return <Script defer data-domain={domain} src={src} strategy="afterInteractive" />;
}
