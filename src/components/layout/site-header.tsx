"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchDialog } from "@/components/search/search-dialog";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Explore", href: "/terrarium-types" },
  { label: "Explore World", href: "/world" },
  { label: "Plant database", href: "/plants" },
  { label: "Materials", href: "/materials" },
  { label: "Guides", href: "/guides" },
  { label: "Tools", href: "/tools" },
  { label: "Inspiration", href: "/scapes" },
  { label: "Blog", href: "/blog" },
];

const SECONDARY = [
  { label: "Moss", href: "/moss" },
  { label: "Ferns", href: "/ferns" },
  { label: "Substrates", href: "/substrates" },
  { label: "Problems", href: "/problems" },
  { label: "Glossary", href: "/glossary" },
  { label: "Indoor green spaces", href: "/indoor-green-spaces" },
  { label: "Explorer Journal", href: "/world/journal" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-glass">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main navigation" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "relative flex h-16 items-center px-2.5 font-sans text-[13px] font-medium transition-colors",
                    isActive(item.href)
                      ? "text-ink after:absolute after:inset-x-2.5 after:bottom-0 after:h-[2px] after:bg-moss"
                      : "text-ink/70 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <div className="hidden sm:block">
            <SearchDialog />
          </div>
          <div className="sm:hidden">
            <SearchDialog variant="icon" />
          </div>
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link
            href="/scapes/planner"
            className="hidden h-9 items-center border border-moss bg-moss px-3.5 font-sans text-[13px] font-medium text-white transition-colors hover:border-[var(--moss-deep)] hover:bg-[var(--moss-deep)] lg:inline-flex"
          >
            Design a scape
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:bg-sunken xl:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            {menuOpen ? (
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="mobile-menu" className="border-t border-line bg-surface xl:hidden">
          <nav aria-label="Mobile navigation" className="container-page max-h-[75vh] overflow-y-auto py-6">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-0">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="block border-b border-line py-3 font-sans text-[15px] text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-sans text-[13px] font-semibold text-muted">More</p>
            <ul className="mt-1 grid grid-cols-2 gap-x-6 gap-y-0">
              {SECONDARY.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="block border-b border-line/60 py-2.5 font-sans text-sm text-ink/80 hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
              <span className="font-sans text-[13px] text-muted">Colour theme</span>
              <ThemeToggle />
            </div>
            <Link
              href="/scapes/planner"
              className="mt-6 inline-flex h-11 items-center border border-moss bg-moss px-5 font-sans text-sm font-medium text-white"
            >
              Design a scape
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
