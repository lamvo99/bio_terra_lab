import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui/navigation";
import { buildMetadata } from "@/lib/seo/metadata";
import { WorldJournal } from "@/features/world/world-journal";

export const metadata: Metadata = buildMetadata({
  title: "Explorer Journal — BioTerra World",
  description:
    "Review the World locations you have visited, species you have discovered, ecosystems you have explored and field notes you have collected. Stored in this browser only.",
  path: "/world/journal",
});

export default function WorldJournalPage() {
  return (
    <>
      <div className="border-b border-line bg-sunken/40">
        <div className="container-page py-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "World", href: "/world" },
              { label: "Explorer Journal" },
            ]}
          />
        </div>
      </div>

      <PageHeader
        eyebrow="Explorer Journal"
        title="Your journey through the living world"
        intro="Every region you open, species you discover in a scene and field note you collect is saved locally in this browser — no account, no sign-in, no cross-device sync."
      >
        <Link href="/world" prefetch={false} className="link-underline text-sm font-medium text-ink">
          Return to the world map
        </Link>
      </PageHeader>

      <WorldJournal />
    </>
  );
}
