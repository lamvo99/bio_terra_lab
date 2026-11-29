import Link from "next/link";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <circle cx="20" cy="20" r="19" stroke="currentColor" strokeWidth="1.25" opacity="0.4" />
      <path
        d="M20 31V15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M20 21c0-5 4-8 9-8 0 5-4 8-9 8Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M20 26c0-4-3-6.5-7.5-6.5 0 4 3.2 6.5 7.5 6.5Z"
        fill="currentColor"
        opacity="0.55"
      />
      <circle cx="20" cy="31" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5">
      <LogoMark className="h-9 w-9 text-ink transition-transform duration-300 group-hover:rotate-6" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.35rem] font-medium tracking-[-0.02em] text-ink">
          BioTerraLab
        </span>
        {!compact ? (
          <span className="mt-1 hidden whitespace-nowrap text-[0.5625rem] font-medium uppercase tracking-[0.22em] text-muted min-[360px]:block">
            Miniature ecosystems
          </span>
        ) : null}
      </span>
    </Link>
  );
}
