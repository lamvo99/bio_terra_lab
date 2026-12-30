import Link from "next/link";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <rect x="5" y="5" width="30" height="30" stroke="currentColor" strokeWidth="1.25" opacity="0.55" />
      <path d="M20 32V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="butt" />
      <path d="M20 22h9v-9c-5 0-9 4-9 9Z" fill="currentColor" opacity="0.9" />
      <path d="M20 27h-8v-8c4.5 0 8 3.5 8 8Z" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="BioTerraLab home">
      <LogoMark className="h-8 w-8 shrink-0 text-ink" />
      <span className="flex flex-col leading-none">
        <span className="font-sans text-[1.2rem] font-semibold tracking-[-0.02em] text-ink">BioTerraLab</span>
        {!compact ? (
          <span className="mt-1 hidden whitespace-nowrap font-sans text-[10.5px] font-normal text-muted min-[360px]:block">
            Miniature ecosystems
          </span>
        ) : null}
      </span>
    </Link>
  );
}
