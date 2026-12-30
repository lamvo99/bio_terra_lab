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
    <ul className={cn("grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {WORLD_BIOMES.map((biome) => {
        const seo = BIOME_SEO[biome.id];
        const guide = TERRARIUM_GUIDES[biome.id];
        return (
          <li key={biome.id} className="border-t border-line py-4">
            <Link href={biomeGuidePath(biome.id)} prefetch={false} className="group block">
              <span className="flex items-center gap-2 font-sans text-[12px] text-muted">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: biome.color }}
                />
                {biome.label}
              </span>
              <span className="mt-1.5 block font-sans text-[1.2rem] font-semibold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-leaf">
                {capitalise(seo.primaryKeyword)}
              </span>
              <span className="mt-1.5 block font-serif text-[14px] leading-relaxed text-muted">{guide.summary}</span>
              <span className="mt-3 inline-block border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink">
                Read the guide
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
