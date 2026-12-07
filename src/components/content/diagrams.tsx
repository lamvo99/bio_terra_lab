import type { ReactNode } from "react";

export type DiagramName =
  | "closed-layers"
  | "mould-cycle"
  | "open-vs-closed"
  | "drainage-layers"
  | "moss-contact"
  | "epiphyte-mount"
  | "paludarium-bank";

function Frame({
  title,
  caption,
  children,
  label,
}: {
  title?: string | null;
  caption?: string | null;
  children: ReactNode;
  label: string;
}) {
  return (
    <figure className="my-8 overflow-hidden rounded-lg border border-line bg-sunken/35">
      <div className="p-3 sm:p-5">
        <svg
          viewBox="0 0 100 72"
          role="img"
          aria-label={label}
          className="h-auto w-full"
          style={{ maxHeight: "24rem" }}
        >
          {children}
        </svg>
      </div>
      {title || caption ? (
        <figcaption className="border-t border-line px-4 py-3">
          {title ? <span className="block font-display text-[1.05rem] text-ink">{title}</span> : null}
          {caption ? <span className="mt-1 block text-[0.75rem] leading-relaxed text-muted">{caption}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Label({ x, y, children, anchor = "start" }: { x: number | string; y: number | string; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily="IBM Plex Mono, monospace" fontSize="2" fill="var(--ink-muted)">
      {children}
    </text>
  );
}

function ClosedLayers({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "The closed system, in section"}
      caption={caption ?? "Water evaporates from the substrate, condenses on the cooler glass and returns to the root zone. The drainage layer is a buffer, not a watering schedule."}
      label="Cross-section diagram of a closed terrarium showing the lid, condensation, plants, substrate, mesh and drainage layer."
    >
      <defs>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="var(--surface)" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="var(--surface)" stopOpacity="0.15" />
          <stop offset="1" stopColor="var(--surface)" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect x="30" y="10" width="60" height="52" rx="4" fill="url(#glass)" stroke="var(--ink)" strokeWidth="0.8" />
      <rect x="28" y="7" width="64" height="3" rx="1.5" fill="var(--brand)" />
      <rect x="32" y="54" width="56" height="8" fill="var(--data-cool)" opacity="0.32" />
      <rect x="32" y="38" width="56" height="15" fill="var(--warm)" opacity="0.32" />
      <line x1="32" y1="53.5" x2="88" y2="53.5" stroke="var(--ink-muted)" strokeWidth="0.5" strokeDasharray="1 1" />
      <g fill="var(--leaf)">
        <path d="M46 38c-5-9 1-15 5-17 2 7 1 13-5 17Z" />
        <path d="M66 38c1-10 6-14 11-15 0 8-4 13-11 15Z" opacity="0.82" />
        <path d="M56 38c-2-7 0-11 4-13 2 6 1 10-4 13Z" opacity="0.72" />
      </g>
      <g fill="var(--data-humidity)" opacity="0.85">
        <circle cx="38" cy="22" r="0.9" />
        <circle cx="48" cy="16" r="0.7" />
        <circle cx="70" cy="20" r="0.8" />
        <circle cx="80" cy="25" r="0.6" />
      </g>
      <path d="M40 23c2-4 5-6 8-7M78 24c-2-4-5-6-8-7" stroke="var(--data-humidity)" strokeWidth="0.5" fill="none" markerEnd="url(#closed-arrow)" />
      <defs>
        <marker id="closed-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-humidity)" />
        </marker>
      </defs>
      <text x="32" y="5" fontFamily="IBM Plex Mono, monospace" fontSize="1.8" fill="var(--ink-muted)">Lid</text>
      <text x="32" y="28" fontFamily="IBM Plex Mono, monospace" fontSize="1.8" fill="var(--ink-muted)">Condensation</text>
      <g fontFamily="IBM Plex Mono, monospace" fontSize="1.7" fill="var(--ink-muted)">
        <text x="32" y="68">Drainage</text>
        <text x="47" y="68">Mesh</text>
        <text x="56" y="68">Substrate</text>
        <text x="76" y="68">Plants</text>
      </g>
    </Frame>
  );
}

function MouldCycle({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Mould is a balance problem, not a stain"}
      caption={caption ?? "Remove the visible patch, then change the conditions that let it return: surface moisture, air exchange and decaying organic matter."}
      label="Cycle diagram showing wet substrate, still air and fresh organic matter feeding mould, with ventilation, drying and springtails as controls."
    >
      <circle cx="50" cy="30" r="19" fill="none" stroke="var(--warning)" strokeWidth="0.7" strokeDasharray="2 1.5" />
      <g>
        <rect x="8" y="24" width="21" height="12" rx="2" fill="var(--data-cool)" opacity="0.18" stroke="var(--data-cool)" strokeWidth="0.6" />
        <Label x="18.5" y="30" anchor="middle">Wet substrate</Label>
        <rect x="38" y="8" width="24" height="12" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.6" />
        <Label x="50" y="14" anchor="middle">Still air</Label>
        <rect x="71" y="24" width="21" height="12" rx="2" fill="var(--warm)" opacity="0.16" stroke="var(--warm)" strokeWidth="0.6" />
        <Label x="81.5" y="30" anchor="middle">Dead matter</Label>
        <rect x="38" y="42" width="24" height="11" rx="2" fill="var(--danger)" opacity="0.14" stroke="var(--danger)" strokeWidth="0.7" />
        <Label x="50" y="48" anchor="middle">Mould</Label>
      </g>
      <path d="M29 29c3 0 5-4 8-8M71 29c-3 0-5-4-8-8M29 31c3 0 5 5 8 10M71 31c-3 0-5 5-8 10" stroke="var(--warning)" strokeWidth="0.6" fill="none" markerEnd="url(#mould-arrow)" />
      <defs>
        <marker id="mould-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--warning)" />
        </marker>
      </defs>
      <path d="M30 58h40" stroke="var(--line)" />
      <Label x="50" y="62" anchor="middle">Control: vent · dry the surface · remove dead matter · springtails</Label>
    </Frame>
  );
}

function OpenVsClosed({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "The lid changes the job"}
      caption={caption ?? "Closed systems recycle water but trap still air. Open systems exchange air but dry faster. Semi-open is the middle ground."}
      label="Two-panel comparison of a closed terrarium with high humidity and low airflow and an open terrarium with lower humidity and constant airflow."
    >
      <g>
        <rect x="8" y="14" width="34" height="40" rx="3" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.7" />
        <rect x="7" y="12" width="36" height="2.5" rx="1.2" fill="var(--brand)" />
        <path d="M12 44h26v8H12z" fill="var(--warm)" opacity="0.35" />
        <path d="M12 40h26v4H12z" fill="var(--leaf)" opacity="0.4" />
        <path d="M20 40c-3-7 1-11 4-13 2 5 1 10-4 13Z" fill="var(--leaf)" />
        <path d="M29 40c1-6 4-9 7-10 0 5-2 9-7 10Z" fill="var(--leaf)" opacity="0.75" />
        <g fill="var(--data-humidity)" opacity="0.8">
          <circle cx="16" cy="23" r="0.8" />
          <circle cx="25" cy="20" r="0.6" />
          <circle cx="34" cy="24" r="0.7" />
        </g>
        <Label x="25" y="59" anchor="middle">Closed · high humidity</Label>
        <Label x="25" y="9" anchor="middle">Still air</Label>
      </g>
      <g>
        <rect x="58" y="14" width="34" height="40" rx="3" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.7" />
        <path d="M62 44h26v8H62z" fill="var(--warm)" opacity="0.35" />
        <path d="M62 40h26v4H62z" fill="var(--leaf)" opacity="0.4" />
        <path d="M70 40c-3-7 1-11 4-13 2 5 1 10-4 13Z" fill="var(--leaf)" />
        <path d="M79 40c1-6 4-9 7-10 0 5-2 9-7 10Z" fill="var(--leaf)" opacity="0.75" />
        <path d="M60 28c-4-2-6-4-8-6M92 28c4-2 6-4 8-6" stroke="var(--data-cool)" strokeWidth="0.6" fill="none" markerEnd="url(#air-arrow)" />
        <defs>
          <marker id="air-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
            <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
          </marker>
        </defs>
        <Label x="75" y="59" anchor="middle">Open · more airflow</Label>
        <Label x="75" y="9" anchor="middle">Dries faster</Label>
      </g>
    </Frame>
  );
}

function DrainageLayers({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A drainage layer that can be inspected"}
      caption={caption ?? "Rinse the aggregate, keep the mesh continuous and leave the water line below the substrate. If the gravel is full of water, the system is already too wet."}
      label="Cross-section of a drainage layer with gravel, a mesh separation, substrate and a water line."
    >
      <rect x="18" y="8" width="64" height="48" rx="3" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.8" />
      <rect x="22" y="38" width="56" height="14" fill="var(--data-cool)" opacity="0.18" />
      <g fill="var(--ink-muted)" opacity="0.55">
        {Array.from({ length: 28 }).map((_, index) => (
          <circle key={index} cx={25 + (index % 14) * 3.8} cy={41 + Math.floor(index / 14) * 3.2} r="1.2" />
        ))}
      </g>
      <path d="M22 37.5h56" stroke="var(--ink)" strokeWidth="0.6" strokeDasharray="1 1" />
      <path d="M22 35h56v3H22z" fill="var(--leaf)" opacity="0.45" />
      <path d="M22 26h56v9H22z" fill="var(--warm)" opacity="0.3" />
      <path d="M22 36h56" stroke="var(--line)" strokeWidth="0.4" />
      <path d="M35 26c-2-5 1-9 3-11 2 4 1 8-3 11Z" fill="var(--leaf)" />
      <path d="M61 26c1-5 4-8 7-9 0 4-2 8-7 9Z" fill="var(--leaf)" opacity="0.75" />
      <Label x="24" y="48">Gravel</Label>
      <Label x="24" y="34.5">Mesh</Label>
      <Label x="24" y="31">Substrate</Label>
      <Label x="60" y="48">Water buffer</Label>
      <path d="M78 40v-8" stroke="var(--data-cool)" strokeWidth="0.5" markerEnd="url(#water-arrow)" />
      <defs>
        <marker id="water-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
    </Frame>
  );
}

function MossContact({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Contact is what keeps moss alive"}
      caption={caption ?? "Moss takes water through its surface. A loose piece traps air underneath and dries from below, however often you mist the top."}
      label="Two-panel diagram comparing loose moss with an air gap underneath and moss pressed into full contact with a damp substrate."
    >
      <g>
        <rect x="8" y="50" width="38" height="8" fill="var(--warm)" opacity="0.35" />
        <path d="M12 46c3-9 21-9 24 0Z" fill="var(--leaf)" opacity="0.8" />
        <path d="M14 48h20" stroke="var(--danger)" strokeWidth="0.5" strokeDasharray="1 1" />
        <path d="M24 46v3.5" stroke="var(--danger)" strokeWidth="0.5" markerEnd="url(#gap-arrow)" />
        <defs>
          <marker id="gap-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
            <path d="M0 0 4 2 0 4z" fill="var(--danger)" />
          </marker>
        </defs>
        <Label x="27" y="13" anchor="middle">Pressed loosely</Label>
        <Label x="27" y="66" anchor="middle">Dries from underneath</Label>
      </g>
      <g>
        <rect x="54" y="50" width="38" height="8" fill="var(--warm)" opacity="0.35" />
        <path d="M58 50c3-3 9-3 12 0s9 3 12 0 6-2 8 0v2H58Z" fill="var(--leaf)" opacity="0.85" />
        <path d="M62 50v3M70 50v3M78 50v3M86 50v3" stroke="var(--leaf)" strokeWidth="0.5" opacity="0.7" />
        <path d="M56 52h36" stroke="var(--data-cool)" strokeWidth="0.6" strokeDasharray="1 0.8" />
        <Label x="73" y="13" anchor="middle">Pressed into contact</Label>
        <Label x="73" y="66" anchor="middle">Water film stays connected</Label>
      </g>
      <Label x="50" y="34" anchor="middle">Same moss · different result</Label>
    </Frame>
  );
}

function EpiphyteMount({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Mount the roots, expose the rhizome"}
      caption={caption ?? "Sphagnum holds moisture around the roots. The rhizome, crown and shield fronds stay above it, or the mount becomes a rot pocket."}
      label="Diagram of an epiphyte mounted on cork, with a sphagnum root pocket, an exposed rhizome, a tie and roots growing into the pocket."
    >
      <path d="M34 10 56 14 52 60 30 56Z" fill="var(--warm)" opacity="0.45" stroke="var(--ink-muted)" strokeWidth="0.6" />
      <path d="M34 10 56 14 52 60 30 56Z" fill="none" stroke="var(--line)" strokeWidth="0.3" />
      <circle cx="45" cy="30" r="6" fill="var(--leaf)" opacity="0.55" />
      <g fill="var(--leaf)">
        <circle cx="42" cy="28" r="0.6" />
        <circle cx="46" cy="26" r="0.5" />
        <circle cx="48" cy="31" r="0.6" />
        <circle cx="43" cy="33" r="0.5" />
      </g>
      <path d="M45 24c2-6 5-9 8-10M45 24c-1-6 0-10 2-12M45 24c4-3 8-3 10-1" stroke="var(--leaf)" strokeWidth="0.8" fill="none" />
      <path d="M45 22c3 0 6 0 8 1" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M33 20c10 4 22 3 26-1" stroke="var(--data-cool)" strokeWidth="0.5" strokeDasharray="1 0.8" fill="none" />
      <Label x="60" y="20">Rhizome exposed</Label>
      <path d="M39 30h-8" stroke="var(--ink-muted)" strokeWidth="0.3" />
      <Label x="9" y="31">Sphagnum</Label>
      <Label x="9" y="35">root pocket</Label>
      <Label x="30" y="66">Cork or driftwood</Label>
      <Label x="58" y="50">Tie over roots,</Label>
      <Label x="58" y="54">not over the crown</Label>
      <path d="M60 40c-3 0-5 2-6 4" stroke="var(--data-cool)" strokeWidth="0.4" fill="none" markerEnd="url(#mount-arrow)" />
      <defs>
        <marker id="mount-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
    </Frame>
  );
}

function PaludariumBank({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A bank built from rock, not soil"}
      caption={caption ?? "Mesh bags of lava rock form a rigid core. A mesh separation and a shallow cap go on top, and the waterline stays below the cap."}
      label="Cross-section of a paludarium bank showing a rock core in mesh bags, a capped slope, the waterline and a siphon point."
    >
      <rect x="8" y="8" width="84" height="54" rx="2" fill="none" stroke="var(--ink)" strokeWidth="0.8" />
      <rect x="60" y="32" width="28" height="26" fill="var(--data-cool)" opacity="0.28" />
      <path d="M12 58 12 24 38 18 60 30 60 58Z" fill="var(--warm)" opacity="0.33" />
      <g fill="var(--ink-muted)" opacity="0.45">
        <circle cx="20" cy="30" r="2.2" />
        <circle cx="27" cy="26" r="2" />
        <circle cx="34" cy="24" r="2.4" />
        <circle cx="44" cy="27" r="2.2" />
        <circle cx="52" cy="31" r="2.4" />
        <circle cx="24" cy="38" r="2.2" />
        <circle cx="33" cy="36" r="2.4" />
        <circle cx="43" cy="36" r="2.2" />
        <circle cx="51" cy="40" r="2.2" />
        <circle cx="30" cy="46" r="2.4" />
        <circle cx="42" cy="46" r="2.2" />
        <circle cx="50" cy="48" r="2.4" />
      </g>
      <path d="M12 24 38 18 60 30" stroke="var(--leaf)" strokeWidth="2.4" fill="none" opacity="0.7" />
      <path d="M12 26 38 20 60 32" stroke="var(--ink-muted)" strokeWidth="0.5" strokeDasharray="1 1" fill="none" />
      <path d="M60 32h28" stroke="var(--data-cool)" strokeWidth="0.6" strokeDasharray="1.2 1" />
      <path d="M74 50v-8" stroke="var(--data-cool)" strokeWidth="0.5" markerEnd="url(#bank-arrow)" />
      <defs>
        <marker id="bank-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="16" y="16">Bank cap + mesh</Label>
      <Label x="16" y="52">Rock core</Label>
      <Label x="16" y="55">in mesh bags</Label>
      <Label x="62" y="38">Waterline</Label>
      <Label x="66" y="56">Siphon point</Label>
    </Frame>
  );
}

export function Diagram({
  name,
  title,
  caption,
}: {
  name: string;
  title?: string | null;
  caption?: string | null;
}) {
  switch (name) {
    case "closed-layers":
      return <ClosedLayers title={title} caption={caption} />;
    case "mould-cycle":
      return <MouldCycle title={title} caption={caption} />;
    case "open-vs-closed":
      return <OpenVsClosed title={title} caption={caption} />;
    case "drainage-layers":
      return <DrainageLayers title={title} caption={caption} />;
    case "moss-contact":
      return <MossContact title={title} caption={caption} />;
    case "epiphyte-mount":
      return <EpiphyteMount title={title} caption={caption} />;
    case "paludarium-bank":
      return <PaludariumBank title={title} caption={caption} />;
    default:
      return null;
  }
}
