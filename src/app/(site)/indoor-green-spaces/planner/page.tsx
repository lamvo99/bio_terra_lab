import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge } from "@/components/ui/primitives";
import { RoomPlanner } from "@/features/tools/components/room-planner";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Room-to-Ecosystem Planner",
  description:
    "Describe a real room — light, surface, humidity and the time you can spare — and see which miniature landscapes fit it.",
  path: "/indoor-green-spaces/planner",
});

export default function RoomPlannerPage() {
  return (
    <>
      <div className="border-b border-border bg-cream/50">
        <div className="container-page py-8 md:py-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Indoor green spaces", href: "/indoor-green-spaces" },
              { label: "Room planner" },
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="forest">Planning tool</Badge>
            <Badge tone="neutral">Runs in your browser</Badge>
          </div>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] md:text-5xl">Room-to-ecosystem planner</h1>
          <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">
            A terrarium that fits the room beats a beautiful build that struggles in it. Describe the light, surface and
            time you have, and the planner will suggest formats that are likely to work.
          </p>
        </div>
      </div>
      <RoomPlanner />
    </>
  );
}
