import Link from "next/link";
import { BIOME_SEO, biomeGuidePath } from "@/content/world/seo";
import { TERRARIUM_GUIDES } from "@/content/world/terrarium-guides";
import { WORLD_BIOMES } from "@/content/world/taxonomy";
import { cn } from "@/lib/utils";

function capitalise(value: string): string {
  return `${value[0]!.toUpperCase()}${value.slice(1)}`;
}

/** Grid of the nine biome terrarium guides, used on the hub and /world. */
export function BiomeGuideCards({ className }: { className?: string }) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {WORLD_BIOMES.map((biome) => {
        const seo = BIOME_SEO[biome.id];
        const guide = TERRARIUM_GUIDES[biome.id];
        return (
          <li key={biome.id} className="h-full">
            <Link
              href={biomeGuidePath(biome.id)}
              prefetch={false}
              className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-leaf/50 hover:bg-page"
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: biome.color }}
                />
                <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                  {biome.label}
                </span>
              </span>
              <span className="mt-3 font-display text-2xl leading-tight text-ink transition-colors group-hover:text-leaf">
                {capitalise(seo.primaryKeyword)}
              </span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-ink/80">{guide.summary}</span>
              <span className="mt-4 border-t border-line pt-3 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                Read the guide
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
