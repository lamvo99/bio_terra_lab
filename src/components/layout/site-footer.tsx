import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";
import type { SiteSettings } from "@/types/content";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "BioTerra World", href: "/world" },
      { label: "Terrarium guides by biome", href: "/world/terrarium-guides" },
      { label: "Terrarium types", href: "/terrarium-types" },
      { label: "Plant database", href: "/plants" },
      { label: "Moss", href: "/moss" },
      { label: "Ferns", href: "/ferns" },
      { label: "Scape library", href: "/scapes" },
      { label: "Indoor green spaces", href: "/indoor-green-spaces" },
    ],
  },
  {
    title: "Reference",
    links: [
      { label: "Materials", href: "/materials" },
      { label: "Substrate recipes", href: "/substrates" },
      { label: "Troubleshooting", href: "/problems" },
      { label: "Glossary", href: "/glossary" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Guides", href: "/guides" },
      { label: "Blog", href: "/blog" },
      { label: "Tools", href: "/tools" },
      { label: "Explorer Journal", href: "/world/journal" },
      { label: "Search", href: "/search" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About BioTerraLab", href: "/about" },
      { label: "Editorial policy", href: "/editorial-policy" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Affiliate disclosure", href: "/affiliate-disclosure" },
    ],
  },
];

export function SiteFooter({ settings }: { settings?: SiteSettings | null }) {
  const email = settings?.contactEmail ?? "qingxun5201314@gmail.com";
  return (
    <footer className="mt-24 border-t border-line bg-deep text-inverse/80">
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5 text-inverse">
              <LogoMark className="h-10 w-10" />
              <span className="font-display text-2xl tracking-[-0.02em] text-inverse">BioTerraLab</span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-inverse/70">
              {settings?.description ??
                "Explore plants, materials, naturalistic designs and practical tools to create thriving miniature ecosystems."}
            </p>
            <p className="mt-4 text-sm">
              <a href={`mailto:${email}`} className="link-underline text-inverse/90">
                {email}
              </a>
            </p>
            <p className="mt-6 text-[0.6875rem] leading-relaxed text-inverse/65">
              {settings?.footerNote ??
                "BioTerraLab is an independent educational resource. We do not sell livestock and we do not guarantee biological outcomes."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-inverse/65">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="text-[0.8125rem] text-inverse/75 transition-colors hover:text-inverse"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-inverse/10 pt-6 text-[0.6875rem] text-inverse/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BioTerraLab. Educational content, not professional advice.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Editorial confidence levels are shown on every technical record.</span>
            <Link href="/editorial-policy" className="hover:text-inverse">
              How we work
            </Link>
            <a href="/feed.xml" className="hover:text-inverse">
              RSS
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
