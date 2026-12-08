import type { ReactNode } from "react";

export type DiagramName =
  | "closed-layers"
  | "mould-cycle"
  | "open-vs-closed"
  | "drainage-layers"
  | "moss-contact"
  | "epiphyte-mount"
  | "paludarium-bank"
  | "gnat-life-cycle"
  | "mite-damage"
  | "root-health"
  | "algae-vs-cyano"
  | "anaerobic-zones"
  | "particle-functions"
  | "charcoal-saturation"
  | "abg-layers"
  | "coir-vs-peat"
  | "pruning-cut"
  | "begonia-crown"
  | "bog-water-level"
  | "mossarium-section"
  | "bottle-tools"
  | "desert-mounding"
  | "epiphyte-wall"
  | "waterline-section"
  | "light-falloff"
  | "desk-light"
  | "wicking"
  | "packing"
  | "pet-barrier"
  | "food-web"
  | "bioactive-vs-sterile"
  | "water-paths"
  | "glass-vs-acrylic"
  | "rebuild-decision";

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


function GnatLifeCycle({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "The fungus gnat cycle runs through the top layer"}
      caption={caption ?? "Adults lay eggs in wet organic matter. Larvae feed in the top few centimetres, pupate, and emerge as adults in roughly three to four weeks in a warm room."}
      label="Life-cycle diagram of fungus gnats showing adults, eggs, larvae and pupae around a wet organic substrate."
    >
      <circle cx="50" cy="34" r="16" fill="none" stroke="var(--line)" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
      <Label x="50" y="32" anchor="middle">3–4 weeks</Label>
      <Label x="50" y="37" anchor="middle">warm + wet</Label>

      <rect x="32" y="2" width="36" height="12" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <ellipse cx="44" cy="8" rx="3" ry="1.6" fill="var(--ink-muted)" />
      <path d="M44 6.4 47 4M44 9.6 47 12" stroke="var(--ink-muted)" strokeWidth="0.4" />
      <Label x="49" y="9">Adult</Label>

      <rect x="72" y="26" width="24" height="12" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <g fill="var(--warm)">
        <circle cx="78" cy="30" r="0.8" />
        <circle cx="81" cy="32" r="0.8" />
        <circle cx="78" cy="34" r="0.8" />
      </g>
      <Label x="83" y="33">Eggs</Label>

      <rect x="32" y="54" width="36" height="12" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <path d="M39 60c2-2 4 2 6 0s4 2 6 0" stroke="var(--brand)" strokeWidth="0.6" fill="none" />
      <Label x="52" y="61">Larvae</Label>

      <rect x="4" y="26" width="24" height="12" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <rect x="10" y="29.5" width="7" height="5" rx="2.5" fill="var(--warm)" opacity="0.7" />
      <Label x="19" y="33">Pupae</Label>

      <path d="M68 10c9 4 12 10 12 16" stroke="var(--data-cool)" strokeWidth="0.6" fill="none" markerEnd="url(#gnat-arrow)" />
      <path d="M82 40c-2 8-8 12-14 14" stroke="var(--data-cool)" strokeWidth="0.6" fill="none" markerEnd="url(#gnat-arrow)" />
      <path d="M32 58c-9-4-12-10-12-16" stroke="var(--data-cool)" strokeWidth="0.6" fill="none" markerEnd="url(#gnat-arrow)" />
      <path d="M20 26c2-8 8-12 14-14" stroke="var(--data-cool)" strokeWidth="0.6" fill="none" markerEnd="url(#gnat-arrow)" />
      <defs>
        <marker id="gnat-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="50" y="70" anchor="middle">Breeding site: wet organic matter in the top layer</Label>
    </Frame>
  );
}

function MiteDamage({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Stippling is damage, not dust"}
      caption={caption ?? "Spider mites remove cell contents from the underside, leaving pale speckles that do not wipe off. Webbing appears in leaf axils and along the edges."}
      label="Two-panel leaf comparison: spider-mite stippling and webbing on the left, removable dust or algae on the right."
    >
      <Label x="50" y="8" anchor="middle">Same leaf, different cause</Label>
      <path d="M10 48C18 20 38 20 44 48 36 60 18 60 10 48Z" fill="var(--leaf)" opacity="0.45" stroke="var(--leaf)" strokeWidth="0.5" />
      <g fill="var(--warm)">
        {Array.from({ length: 26 }).map((_, index) => (
          <circle key={index} cx={17 + (index % 7) * 3.4} cy={30 + Math.floor(index / 7) * 4.2} r="0.65" />
        ))}
      </g>
      <path d="M14 44c7-6 15-6 22 0M16 37c6-4 12-4 17 0M19 51c5-3 10-3 14 0" stroke="var(--surface)" strokeWidth="0.35" fill="none" opacity="0.9" />
      <circle cx="31" cy="38" r="2.2" fill="var(--danger)" opacity="0.25" />
      <ellipse cx="31" cy="38" rx="1.6" ry="1" fill="var(--danger)" opacity="0.8" />
      <path d="M30 37 28 36M32 37 34 36M30 39 28 40M32 39 34 40" stroke="var(--danger)" strokeWidth="0.35" />
      <Label x="27" y="66" anchor="middle">Stippling + webbing</Label>

      <path d="M56 48C64 20 84 20 90 48 82 60 64 60 56 48Z" fill="var(--leaf)" opacity="0.45" stroke="var(--leaf)" strokeWidth="0.5" />
      <g fill="var(--ink-muted)" opacity="0.35">
        {Array.from({ length: 30 }).map((_, index) => (
          <circle key={index} cx={62 + (index % 8) * 3.4} cy={29 + Math.floor(index / 8) * 5} r="0.55" />
        ))}
      </g>
      <path d="M60 54c8-3 16-3 24 0" stroke="var(--data-cool)" strokeWidth="0.5" fill="none" markerEnd="url(#wipe-arrow)" />
      <defs>
        <marker id="wipe-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="73" y="66" anchor="middle">Dust or algae: wipes off</Label>
    </Frame>
  );
}

function RootHealth({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Roots tell you which problem you have"}
      caption={caption ?? "Healthy roots are firm and pale in a crumbly mix. Rotted roots are brown, soft and sitting in a dark, wet layer with little air."}
      label="Cross-section comparing healthy pale roots in moist substrate with brown rotted roots in waterlogged substrate."
    >
      <Label x="26" y="10" anchor="middle">Healthy</Label>
      <rect x="8" y="14" width="36" height="46" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="11" y="32" width="30" height="25" fill="var(--warm)" opacity="0.35" />
      <path d="M26 32v-8M26 32c-4 4-7 6-10 10M26 32c4 4 7 6 10 10M26 32c-1 8-2 12-3 16M26 32c1 8 2 12 3 16" stroke="var(--surface)" strokeWidth="0.9" fill="none" />
      <path d="M17 42c2 0 4 2 5 4M35 42c-2 0-4 2-5 4" stroke="var(--surface)" strokeWidth="0.7" fill="none" />
      <Label x="26" y="66" anchor="middle">Firm, pale roots</Label>

      <Label x="74" y="10" anchor="middle">Waterlogged</Label>
      <rect x="56" y="14" width="36" height="46" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="59" y="30" width="30" height="27" fill="var(--ink-muted)" opacity="0.35" />
      <rect x="59" y="46" width="30" height="11" fill="var(--data-cool)" opacity="0.35" />
      <path d="M74 30v-6M74 30c-4 4-7 6-10 10M74 30c4 4 7 6 10 10M74 30c-1 8-2 12-3 16M74 30c1 8 2 12 3 16" stroke="var(--danger)" strokeWidth="0.9" fill="none" opacity="0.8" />
      <path d="M74 46c-3 2-5 4-6 7M74 46c3 2 5 4 6 7" stroke="var(--danger)" strokeWidth="0.7" fill="none" opacity="0.8" />
      <path d="M59 46h30" stroke="var(--data-cool)" strokeWidth="0.4" strokeDasharray="1 1" />
      <Label x="74" y="66" anchor="middle">Brown, soft roots + sour smell</Label>
    </Frame>
  );
}

function AlgaeVsCyano({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Algae and cyanobacteria are different problems"}
      caption={caption ?? "Algae need light and grow as a green film on glass. Cyanobacteria form a dark mat on the substrate or waterline and often smell unpleasant."}
      label="Two-panel comparison of green algae film on terrarium glass and a dark cyanobacteria mat on substrate."
    >
      <Label x="50" y="9" anchor="middle">Not the same problem</Label>

      <rect x="8" y="16" width="38" height="42" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="11" y="50" width="32" height="6" fill="var(--warm)" opacity="0.4" />
      <path d="M11 20c0 10 0 20 0 30M45 20c0 10 0 20 0 30" stroke="var(--leaf)" strokeWidth="2" opacity="0.5" />
      <path d="M15 24c4-2 6 2 10 0M31 28c4-2 6 2 10 0M15 38c4-2 6 2 10 0M31 42c4-2 6 2 10 0" stroke="var(--leaf)" strokeWidth="0.6" fill="none" />
      <Label x="27" y="65" anchor="middle">Algae: green film on glass</Label>

      <rect x="54" y="16" width="38" height="42" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="57" y="34" width="32" height="20" fill="var(--ink-muted)" opacity="0.3" />
      <path d="M57 36c5-3 10 2 15-1s10 2 17-1v6c-7 3-12-2-17 1s-10-2-15 1Z" fill="var(--data-cool)" opacity="0.55" />
      <g fill="var(--surface)" opacity="0.8">
        <circle cx="64" cy="45" r="0.7" />
        <circle cx="72" cy="47" r="0.6" />
        <circle cx="80" cy="44" r="0.7" />
      </g>
      <Label x="73" y="65" anchor="middle">Cyanobacteria: mat + smell</Label>
    </Frame>
  );
}

function AnaerobicZones({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A sour smell means the lower layer has no oxygen"}
      caption={caption ?? "Water fills the air spaces, oxygen drops with depth, and anaerobic bacteria produce hydrogen sulphide. Venting the top does not fix the bottom."}
      label="Cross-section of terrarium substrate showing an aerobic top layer, a low-oxygen middle and an anaerobic bottom layer with gas bubbles."
    >
      <rect x="18" y="10" width="64" height="54" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="21" y="16" width="58" height="14" fill="var(--warm)" opacity="0.28" />
      <rect x="21" y="30" width="58" height="16" fill="var(--warm)" opacity="0.45" />
      <rect x="21" y="46" width="58" height="15" fill="var(--ink-muted)" opacity="0.5" />
      <path d="M21 30h58M21 46h58" stroke="var(--line)" strokeWidth="0.4" />
      <Label x="24" y="23">Aerobic</Label>
      <Label x="24" y="38">Low oxygen</Label>
      <Label x="24" y="53">Anaerobic</Label>
      <Label x="24" y="58">H₂S + sour smell</Label>
      <g fill="var(--surface)" opacity="0.7">
        <circle cx="60" cy="52" r="0.8" />
        <circle cx="66" cy="50" r="0.6" />
        <circle cx="71" cy="54" r="0.7" />
        <circle cx="64" cy="56" r="0.6" />
      </g>
      <path d="M12 18v40" stroke="var(--data-cool)" strokeWidth="0.5" markerEnd="url(#o2-arrow)" />
      <defs>
        <marker id="o2-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="8" y="16">O₂</Label>
      <Label x="8" y="62">low</Label>
      <Label x="50" y="70" anchor="middle">Water + compaction close the air spaces</Label>
    </Frame>
  );
}


function ParticleFunctions({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Particle shape sets the job"}
      caption={caption ?? "Coarse, porous materials create air space. Fine sand fills the gaps. A drainage layer needs connected pores, not just a hard material."}
      label="Four-column comparison of pumice, lava rock, perlite and sand showing air space and water retention."
    >
      <Label x="50" y="8" anchor="middle">Same volume, different pore space</Label>
      <Label x="8" y="14">AIR</Label>
      <rect x="16" y="12" width="4" height="2" fill="var(--data-cool)" />
      <Label x="24" y="14">WATER</Label>
      <rect x="36" y="12" width="4" height="2" fill="var(--data-humidity)" />

      <rect x="5" y="18" width="19" height="28" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.4" />
      <g fill="var(--ink-muted)" opacity="0.45">
        <circle cx="10" cy="24" r="2.2" />
        <circle cx="16" cy="27" r="2.4" />
        <circle cx="11" cy="33" r="2.1" />
        <circle cx="18" cy="35" r="2.3" />
        <circle cx="14" cy="41" r="2.2" />
      </g>
      <g fill="var(--surface)" opacity="0.8">
        <circle cx="10" cy="24" r="0.7" />
        <circle cx="16" cy="27" r="0.8" />
        <circle cx="11" cy="33" r="0.6" />
        <circle cx="18" cy="35" r="0.7" />
      </g>
      <Label x="14.5" y="52" anchor="middle">Pumice</Label>
      <rect x="7" y="55" width="13" height="2.6" fill="var(--data-cool)" opacity="0.8" />
      <rect x="7" y="59" width="5" height="2.6" fill="var(--data-humidity)" opacity="0.8" />

      <rect x="28" y="18" width="19" height="28" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.4" />
      <g fill="var(--danger)" opacity="0.35">
        <circle cx="33" cy="24" r="2.4" />
        <circle cx="39" cy="28" r="2.2" />
        <circle cx="34" cy="34" r="2.5" />
        <circle cx="41" cy="36" r="2.1" />
        <circle cx="37" cy="42" r="2.3" />
      </g>
      <g fill="var(--surface)" opacity="0.75">
        <circle cx="33" cy="24" r="0.8" />
        <circle cx="39" cy="28" r="0.7" />
        <circle cx="34" cy="34" r="0.8" />
      </g>
      <Label x="37.5" y="52" anchor="middle">Lava rock</Label>
      <rect x="30" y="55" width="13" height="2.6" fill="var(--data-cool)" opacity="0.8" />
      <rect x="30" y="59" width="6" height="2.6" fill="var(--data-humidity)" opacity="0.8" />

      <rect x="51" y="18" width="19" height="28" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.4" />
      <g fill="var(--surface)" stroke="var(--ink-muted)" strokeWidth="0.3">
        <circle cx="56" cy="24" r="2.1" />
        <circle cx="62" cy="27" r="2.4" />
        <circle cx="57" cy="33" r="2.2" />
        <circle cx="64" cy="35" r="2.3" />
        <circle cx="60" cy="41" r="2.2" />
      </g>
      <Label x="60.5" y="52" anchor="middle">Perlite</Label>
      <rect x="53" y="55" width="13" height="2.6" fill="var(--data-cool)" opacity="0.8" />
      <rect x="53" y="59" width="4" height="2.6" fill="var(--data-humidity)" opacity="0.8" />

      <rect x="74" y="18" width="19" height="28" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.4" />
      <g fill="var(--warm)" opacity="0.55">
        {Array.from({ length: 30 }).map((_, index) => (
          <circle key={index} cx={77 + (index % 6) * 2.8} cy={22 + Math.floor(index / 6) * 3.4} r="0.7" />
        ))}
      </g>
      <Label x="83.5" y="52" anchor="middle">Fine sand</Label>
      <rect x="76" y="55" width="4" height="2.6" fill="var(--data-cool)" opacity="0.8" />
      <rect x="76" y="59" width="15" height="2.6" fill="var(--data-humidity)" opacity="0.8" />

      <Label x="50" y="69" anchor="middle">Air space falls as particles get finer</Label>
    </Frame>
  );
}

function CharcoalSaturation({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Charcoal has a finite capacity"}
      caption={caption ?? "Adsorption is fast at first and then slows as the pore sites fill. Once saturated, the charcoal stops helping and can release what it held."}
      label="Graph showing activated charcoal adsorption rising quickly and then plateauing as pore sites saturate."
    >
      <Label x="10" y="10">capacity</Label>
      <Label x="78" y="66">time</Label>
      <path d="M18 56h66M18 56V12" stroke="var(--ink-muted)" strokeWidth="0.5" />
      <path d="M18 56C32 48 42 26 58 20S78 18 84 18" stroke="var(--brand)" strokeWidth="1" fill="none" />
      <path d="M18 20h66" stroke="var(--line)" strokeWidth="0.4" strokeDasharray="1.5 1" />
      <Label x="46" y="17">saturation</Label>
      <g fill="var(--surface)" stroke="var(--ink-muted)" strokeWidth="0.3">
        <circle cx="26" cy="46" r="2" />
        <circle cx="31" cy="40" r="2" />
        <circle cx="36" cy="35" r="2" />
      </g>
      <g fill="var(--ink-muted)" opacity="0.8">
        <circle cx="66" cy="26" r="2" />
        <circle cx="72" cy="26" r="2" />
        <circle cx="78" cy="26" r="2" />
      </g>
      <Label x="27" y="62">open pores</Label>
      <Label x="68" y="34">filled pores</Label>
      <Label x="50" y="70" anchor="middle">A thin layer is a buffer, not a filter</Label>
    </Frame>
  );
}

function AbgLayers({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "ABG is a structure, not a magic ratio"}
      caption={caption ?? "Bark creates air space, coir holds water, sphagnum keeps the surface humid and pumice keeps the mix open. The ratio changes with the batch, not the principle."}
      label="Cross-section of an ABG-style mix showing bark, coir, sphagnum and pumice as separate structural roles."
    >
      <Label x="50" y="9" anchor="middle">Four jobs in one mix</Label>
      <rect x="16" y="14" width="68" height="44" rx="3" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="19" y="17" width="62" height="10" fill="var(--warm)" opacity="0.55" />
      <rect x="19" y="27" width="62" height="10" fill="var(--ink-muted)" opacity="0.45" />
      <rect x="19" y="37" width="62" height="10" fill="var(--leaf)" opacity="0.4" />
      <rect x="19" y="47" width="62" height="8" fill="var(--data-cool)" opacity="0.35" />
      <g fill="var(--surface)" opacity="0.7">
        <circle cx="28" cy="22" r="1" />
        <circle cx="44" cy="21" r="0.9" />
        <circle cx="62" cy="22" r="1" />
        <circle cx="72" cy="21" r="0.8" />
      </g>
      <Label x="22" y="23">Bark</Label>
      <Label x="22" y="33">Coir</Label>
      <Label x="22" y="43">Sphagnum</Label>
      <Label x="22" y="53">Pumice</Label>
      <Label x="66" y="23">air</Label>
      <Label x="66" y="33">water</Label>
      <Label x="66" y="43">surface</Label>
      <Label x="66" y="53">drainage</Label>
      <Label x="50" y="66" anchor="middle">Mix by volume, then test with a squeeze</Label>
    </Frame>
  );
}

function CoirVsPeat({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Both hold water; they age differently"}
      caption={caption ?? "Coir keeps long fibres and air gaps. Peat is finer and compacts more as it breaks down, which changes drainage after a year."}
      label="Two-panel comparison of fibrous coco coir with air gaps and fine peat moss with a dense water film."
    >
      <Label x="50" y="9" anchor="middle">Structure, not just water holding</Label>

      <rect x="8" y="16" width="38" height="40" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <g stroke="var(--warm)" strokeWidth="0.7" opacity="0.8" fill="none">
        <path d="M13 24c6-4 12 2 18-2s8 2 10 0" />
        <path d="M13 31c7-3 13 3 19-1s7 2 9 1" />
        <path d="M13 38c6-3 12 2 18-1s8 3 10 1" />
        <path d="M13 45c7-4 13 2 19-2s8 2 9 0" />
      </g>
      <Label x="27" y="66" anchor="middle">Coir: fibres + air</Label>

      <rect x="54" y="16" width="38" height="40" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <g fill="var(--ink-muted)" opacity="0.45">
        {Array.from({ length: 40 }).map((_, index) => (
          <circle key={index} cx={58 + (index % 8) * 3.8} cy={21 + Math.floor(index / 8) * 6} r="0.7" />
        ))}
      </g>
      <path d="M56 48h34" stroke="var(--data-humidity)" strokeWidth="0.5" strokeDasharray="1 0.8" />
      <Label x="73" y="66" anchor="middle">Peat: fine + compacts</Label>
    </Frame>
  );
}


function PruningCut({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Cut above a node, not through bare stem"}
      caption={caption ?? "A clean cut just above a leaf node leaves a bud that can break. A long stub dies back and invites rot."}
      label="Two-panel diagram showing a pruning cut just above a leaf node and a cut leaving a long bare stub."
    >
      <Label x="50" y="9" anchor="middle">Where the cut goes</Label>

      <g>
        <path d="M20 58V18" stroke="var(--brand)" strokeWidth="1.2" />
        <path d="M20 40c-5-3-8-6-9-10M20 40c5-3 8-6 9-10M20 30c-5-2-7-5-8-9M20 30c5-2 7-5 8-9" stroke="var(--leaf)" strokeWidth="0.8" fill="none" />
        <circle cx="20" cy="42" r="1.4" fill="var(--warm)" />
        <path d="M13 42h14" stroke="var(--danger)" strokeWidth="0.5" strokeDasharray="1 1" />
        <Label x="20" y="66" anchor="middle">Cut just above a node</Label>
        <Label x="20" y="70" anchor="middle">New shoots break here</Label>
      </g>

      <g>
        <path d="M75 58V18" stroke="var(--brand)" strokeWidth="1.2" />
        <path d="M75 46c-5-3-8-6-9-10M75 46c5-3 8-6 9-10M75 34c-5-2-7-5-8-9M75 34c5-2 7-5 8-9" stroke="var(--leaf)" strokeWidth="0.8" fill="none" />
        <path d="M68 54h14" stroke="var(--danger)" strokeWidth="0.5" strokeDasharray="1 1" />
        <path d="M75 54v-6" stroke="var(--danger)" strokeWidth="0.8" />
        <Label x="75" y="66" anchor="middle">Long bare stub</Label>
        <Label x="75" y="70" anchor="middle">Dies back and rots</Label>
      </g>
    </Frame>
  );
}

function BegoniaCrown({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "The crown stays above the mix"}
      caption={caption ?? "A buried crown stays wet and rots. Plant the stem high, angle it slightly and water the substrate at the edge, not over the leaves."}
      label="Two-panel cross-section of a Begonia planted with the crown above the substrate and another with the crown buried."
    >
      <Label x="50" y="9" anchor="middle">Plant height decides survival</Label>

      <g>
        <rect x="8" y="40" width="34" height="18" fill="var(--warm)" opacity="0.35" />
        <path d="M25 40V24" stroke="var(--brand)" strokeWidth="1" />
        <path d="M25 28c-5-3-8-6-9-10M25 28c5-3 8-6 9-10M25 34c-5-2-7-5-8-8M25 34c5-2 7-5 8-8" stroke="var(--leaf)" strokeWidth="0.8" fill="none" />
        <path d="M14 40h22" stroke="var(--data-cool)" strokeWidth="0.4" strokeDasharray="1 1" />
        <Label x="25" y="63" anchor="middle">Crown above the mix</Label>
      </g>

      <g>
        <rect x="58" y="40" width="34" height="18" fill="var(--ink-muted)" opacity="0.4" />
        <path d="M75 52V26" stroke="var(--danger)" strokeWidth="1" />
        <path d="M75 30c-5-3-8-6-9-10M75 30c5-3 8-6 9-10" stroke="var(--leaf)" strokeWidth="0.8" fill="none" opacity="0.6" />
        <path d="M66 40h18" stroke="var(--data-cool)" strokeWidth="0.4" strokeDasharray="1 1" />
        <Label x="75" y="63" anchor="middle">Crown buried and wet</Label>
        <Label x="75" y="67" anchor="middle">Stem base rots</Label>
      </g>
    </Frame>
  );
}

function BogWaterLevel({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Bog plants want the waterline below the crown"}
      caption={caption ?? "A bog tray keeps the substrate saturated, but the growing crown stays above the water. Distilled or rainwater only; minerals and fertiliser accumulate."}
      label="Cross-section of a carnivorous bog tray showing a saturated substrate, a water tray and the crown above the waterline."
    >
      <rect x="16" y="12" width="68" height="46" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="19" y="30" width="62" height="25" fill="var(--ink-muted)" opacity="0.35" />
      <rect x="19" y="46" width="62" height="9" fill="var(--data-cool)" opacity="0.45" />
      <path d="M19 46h62" stroke="var(--data-cool)" strokeWidth="0.5" strokeDasharray="1 1" />
      <path d="M50 46V24" stroke="var(--brand)" strokeWidth="1" />
      <path d="M50 28c-5-3-8-6-9-10M50 28c5-3 8-6 9-10" stroke="var(--leaf)" strokeWidth="0.8" fill="none" />
      <circle cx="50" cy="24" r="1.2" fill="var(--warm)" />
      <Label x="24" y="26">Crown above water</Label>
      <Label x="24" y="42">Saturated mix</Label>
      <Label x="24" y="52">Water tray</Label>
      <Label x="50" y="66" anchor="middle">Waterline stays below the crown</Label>
      <Label x="50" y="70" anchor="middle">Distilled or rainwater only</Label>
    </Frame>
  );
}


function MossariumSection({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A mossarium is shallow by design"}
      caption={caption ?? "Moss takes water through its surface, so contact and air exchange matter more than a deep reservoir. A shallow base keeps the moss close to the water film and easy to inspect."}
      label="Cross-section of a shallow mossarium showing a thin substrate, a moss layer in full contact and ventilation above the lid."
    >
      <rect x="14" y="22" width="72" height="38" rx="3" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="17" y="44" width="66" height="13" fill="var(--warm)" opacity="0.3" />
      <path d="M20 44c3-4 9-4 12 0s9 4 12 0 9-4 12 0 9 4 12 0 7-3 12 0v2H20Z" fill="var(--leaf)" opacity="0.8" />
      <path d="M24 48c3-2 6-2 9 0M38 48c3-2 6-2 9 0M52 48c3-2 6-2 9 0" stroke="var(--leaf)" strokeWidth="0.5" fill="none" />
      <path d="M18 22h64" stroke="var(--ink-muted)" strokeWidth="0.5" strokeDasharray="1 1" />
      <path d="M30 17v-3M46 17v-3M62 17v-3M78 17v-3" stroke="var(--data-cool)" strokeWidth="0.5" markerEnd="url(#moss-air)" />
      <defs>
        <marker id="moss-air" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="24" y="39">Moss in contact</Label>
      <Label x="24" y="55">Thin base</Label>
      <Label x="50" y="12" anchor="middle">Vent, do not seal wet</Label>
      <Label x="50" y="68" anchor="middle">No deep reservoir needed</Label>
    </Frame>
  );
}

function BottleTools({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A narrow neck is an access problem"}
      caption={caption ?? "Long tweezers, a paper funnel, a wire hook and a fine mister do most of the work. Plant the back first and keep the glass clear as you go."}
      label="Diagram of a narrow-neck bottle terrarium with long tweezers, a paper funnel, a wire hook and a spray bottle."
    >
      <path d="M42 10h16v6c0 6 8 8 8 16v26H34V32c0-8 8-10 8-16Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="40" y="10" width="20" height="4" rx="2" fill="var(--brand)" />
      <path d="M36 48h28v8H36Z" fill="var(--warm)" opacity="0.35" />
      <path d="M36 44h28v4H36Z" fill="var(--leaf)" opacity="0.4" />
      <path d="M22 18 34 44M22 26l10 2M78 18 66 44M78 26l-10 2" stroke="var(--ink-muted)" strokeWidth="0.5" />
      <path d="M16 20c4-2 8-2 12 2M84 20c-4-2-8-2-12 2" stroke="var(--data-cool)" strokeWidth="0.5" fill="none" />
      <Label x="50" y="64" anchor="middle">Plant back to front</Label>
      <Label x="16" y="14">Tweezers</Label>
      <Label x="74" y="14">Hook</Label>
      <Label x="50" y="70" anchor="middle">Paper funnel for substrate</Label>
      <path d="M58 34h12v8H58Z" fill="var(--data-cool)" opacity="0.25" />
      <path d="M70 36h4v4h-4Z" fill="var(--data-cool)" opacity="0.5" />
      <Label x="64" y="49">Mister</Label>
    </Frame>
  );
}

function DesertMounding({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Mound the substrate, leave the front open"}
      caption={caption ?? "A desert display reads as a landscape when the substrate rises toward the back and falls away at the front. The open foreground gives the eye a resting place."}
      label="Cross-section of an open desert terrarium with a mounded substrate, drainage layer and an open foreground."
    >
      <path d="M10 20v40h80V20" fill="none" stroke="var(--ink)" strokeWidth="0.6" />
      <path d="M12 58h76" stroke="var(--ink)" strokeWidth="0.6" />
      <path d="M14 58V34c10-8 22-10 34-6s22 6 36 2v28Z" fill="var(--warm)" opacity="0.35" />
      <path d="M14 52c12-8 24-10 36-6s22 4 36 0v6H14Z" fill="var(--data-cool)" opacity="0.2" />
      <path d="M14 48c12-8 24-10 36-6s22 4 36 0" stroke="var(--leaf)" strokeWidth="0.6" strokeDasharray="1 1" fill="none" />
      <path d="M30 40c-4-5-1-9 2-11 2 4 2 8-2 11ZM50 36c-3-5 0-9 3-11 1 4 1 8-3 11ZM66 38c2-5 6-7 9-7-1 5-4 8-9 7Z" fill="var(--leaf)" />
      <Label x="26" y="30">Mound rises to the back</Label>
      <Label x="20" y="56">Open foreground</Label>
      <Label x="56" y="56">Drainage</Label>
      <Label x="50" y="68" anchor="middle">Top dressing follows the slope</Label>
    </Frame>
  );
}

function EpiphyteWall({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A wall needs pockets, air and a drain path"}
      caption={caption ?? "Mount plants at an angle, keep moss around the roots and leave an air gap behind the backing. Water should move down the wall, not sit behind it."}
      label="Cross-section of an epiphyte wall with a backing panel, moss pockets, mounted plants, an air gap and a drain path."
    >
      <rect x="20" y="10" width="60" height="52" fill="none" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="24" y="14" width="10" height="44" fill="var(--warm)" opacity="0.45" />
      <rect x="34" y="14" width="3" height="44" fill="var(--line)" opacity="0.7" />
      <g fill="var(--leaf)">
        <circle cx="40" cy="24" r="4" opacity="0.6" />
        <circle cx="40" cy="40" r="5" opacity="0.5" />
        <circle cx="40" cy="52" r="3.5" opacity="0.6" />
      </g>
      <path d="M44 22c5-4 8-4 11-2M45 38c5-3 8-3 11 0M43 50c4-2 7-2 9 0" stroke="var(--brand)" strokeWidth="0.7" fill="none" />
      <path d="M66 66V20" stroke="var(--data-cool)" strokeWidth="0.5" strokeDasharray="1 1" markerEnd="url(#wall-flow)" />
      <defs>
        <marker id="wall-flow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="50" y="21">Moss pocket</Label>
      <Label x="50" y="38">Mount angle</Label>
      <Label x="50" y="56">Air gap</Label>
      <Label x="50" y="68" anchor="middle">Water flows down, not behind</Label>
    </Frame>
  );
}

function WaterlineSection({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "The waterline is a design and engineering line"}
      caption={caption ?? "Set the water level first, slope the bank back from it and hide the filter without sealing it in. Marginal plants soften the transition; the foreground stays open."}
      label="Cross-section of a paludarium waterline with a sloped bank, marginal plants, a hidden filter intake and a siphon point."
    >
      <rect x="10" y="10" width="80" height="52" rx="2" fill="none" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="58" y="32" width="30" height="26" fill="var(--data-cool)" opacity="0.3" />
      <path d="M14 58 14 24 36 18 58 30 58 58Z" fill="var(--warm)" opacity="0.35" />
      <path d="M14 24 36 18 58 30" stroke="var(--leaf)" strokeWidth="2" fill="none" opacity="0.7" />
      <path d="M58 32h30" stroke="var(--data-cool)" strokeWidth="0.6" strokeDasharray="1.2 1" />
      <g fill="var(--leaf)">
        <path d="M30 22c-3-5 0-8 3-9 1 4 0 7-3 9ZM42 26c-2-5 1-8 4-9 0 4-1 7-4 9Z" />
      </g>
      <rect x="66" y="44" width="8" height="8" rx="1" fill="var(--ink-muted)" opacity="0.5" />
      <path d="M70 44v-6" stroke="var(--ink-muted)" strokeWidth="0.5" />
      <path d="M82 52v-9" stroke="var(--data-cool)" strokeWidth="0.5" markerEnd="url(#siphon-arrow)" />
      <defs>
        <marker id="siphon-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="18" y="16">Bank slopes back</Label>
      <Label x="60" y="40">Waterline</Label>
      <Label x="66" y="56">Filter</Label>
      <Label x="50" y="68" anchor="middle">Siphon point stays accessible</Label>
    </Frame>
  );
}


function LightFalloff({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Light falls away fast with distance"}
      caption={caption ?? "A plant one metre from a window receives a fraction of the light at the glass. The back of a shelf is a different habitat from the front."}
      label="Diagram of light falling away with distance from a window, with bright, medium and dim zones."
    >
      <rect x="8" y="12" width="6" height="44" fill="var(--data-cool)" opacity="0.5" />
      <Label x="11" y="9" anchor="middle">Window</Label>
      <path d="M14 20h72M14 30h72M14 40h72M14 50h72" stroke="var(--warm)" strokeWidth="0.4" strokeDasharray="2 2" opacity="0.5" />
      <g fill="var(--leaf)">
        <path d="M26 50c-3-8 1-12 4-14 2 6 1 11-4 14Z" />
        <path d="M50 50c-2-6 1-9 3-11 1 5 1 8-3 11Z" opacity="0.75" />
        <path d="M72 50c-2-4 1-7 2-8 1 4 1 6-2 8Z" opacity="0.55" />
      </g>
      <rect x="22" y="50" width="10" height="3" fill="var(--warm)" opacity="0.5" />
      <rect x="47" y="50" width="10" height="3" fill="var(--warm)" opacity="0.4" />
      <rect x="69" y="50" width="10" height="3" fill="var(--warm)" opacity="0.3" />
      <Label x="27" y="60" anchor="middle">Bright</Label>
      <Label x="52" y="60" anchor="middle">Medium</Label>
      <Label x="74" y="60" anchor="middle">Dim</Label>
      <Label x="50" y="69" anchor="middle">Distance and shelf depth change the plant list</Label>
    </Frame>
  );
}

function DeskLight({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A monitor is not a grow light"}
      caption={caption ?? "Office light is a mix of window light, ceiling light and screen glow. Only the first two contribute useful plant light, and both fall off quickly."}
      label="Diagram of a desk terrarium with light from a window, ceiling and monitor, showing which sources matter."
    >
      <rect x="8" y="12" width="6" height="30" fill="var(--data-cool)" opacity="0.45" />
      <Label x="11" y="9" anchor="middle">Window</Label>
      <path d="M14 22h20" stroke="var(--warm)" strokeWidth="0.5" strokeDasharray="1 1" />
      <rect x="34" y="44" width="52" height="4" fill="var(--warm)" opacity="0.4" />
      <rect x="56" y="28" width="20" height="16" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.5" />
      <path d="M58 30h28v6H58Z" fill="var(--ink-muted)" opacity="0.35" />
      <path d="M66 18v-6M72 18v-6" stroke="var(--data-humidity)" strokeWidth="0.5" markerEnd="url(#desk-light-arrow)" />
      <defs>
        <marker id="desk-light-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-humidity)" />
        </marker>
      </defs>
      <Label x="50" y="24">Lamp</Label>
      <Label x="70" y="40">Monitor</Label>
      <Label x="30" y="58">Terrarium at the desk edge</Label>
      <Label x="50" y="69" anchor="middle">Move it closer to the window or add a lamp</Label>
    </Frame>
  );
}

function Wicking({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "A wick moves water slowly, not a flood"}
      caption={caption ?? "A cotton wick can lift water from a reservoir into the substrate over days. It is a buffer for a short trip, not a permanent watering system."}
      label="Cross-section of a terrarium with a water reservoir below, a cotton wick and moist substrate above."
    >
      <rect x="18" y="12" width="64" height="50" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="21" y="18" width="58" height="24" fill="var(--warm)" opacity="0.35" />
      <rect x="21" y="44" width="58" height="14" fill="var(--data-cool)" opacity="0.35" />
      <path d="M50 56V26" stroke="var(--brand)" strokeWidth="1.2" />
      <path d="M50 56c-3-5-3-9 0-13s3-8 0-12" stroke="var(--brand)" strokeWidth="0.6" fill="none" />
      <path d="M21 42h58" stroke="var(--ink-muted)" strokeWidth="0.4" strokeDasharray="1 1" />
      <Label x="24" y="30">Moist substrate</Label>
      <Label x="24" y="52">Reservoir</Label>
      <Label x="54" y="40">Wick</Label>
      <Label x="50" y="69" anchor="middle">Water moves up; it does not fill the base</Label>
    </Frame>
  );
}

function Packing({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Drain, brace, keep upright"}
      caption={caption ?? "A full terrarium is heavy and top-heavy. Drain the reservoir, brace the hardscape, pack the gaps and keep the box upright in the car."}
      label="Diagram of a terrarium packed in a box with padding, an upright arrow and a drained reservoir."
    >
      <rect x="10" y="16" width="80" height="46" rx="2" fill="none" stroke="var(--ink)" strokeWidth="0.7" />
      <rect x="30" y="24" width="40" height="30" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.5" />
      <path d="M30 44h40" stroke="var(--data-cool)" strokeWidth="0.4" strokeDasharray="1 1" />
      <rect x="14" y="20" width="12" height="38" fill="var(--warm)" opacity="0.25" />
      <rect x="74" y="20" width="12" height="38" fill="var(--warm)" opacity="0.25" />
      <rect x="30" y="57" width="40" height="3" fill="var(--warm)" opacity="0.3" />
      <path d="M50 12V4" stroke="var(--brand)" strokeWidth="1" markerEnd="url(#up-arrow)" />
      <defs>
        <marker id="up-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--brand)" />
        </marker>
      </defs>
      <Label x="50" y="10" anchor="middle">Keep upright</Label>
      <Label x="24" y="63">Padding</Label>
      <Label x="62" y="63">Drained base</Label>
    </Frame>
  );
}

function PetBarrier({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Access is the real safety feature"}
      caption={caption ?? "A high shelf, a secure lid and no trailing leaves do more than a list of “safe” plants. Cats can reach more than the label suggests."}
      label="Diagram of a terrarium on a high shelf with a cat below, showing the height barrier and a secure lid."
    >
      <rect x="12" y="14" width="76" height="4" fill="var(--warm)" opacity="0.5" />
      <rect x="24" y="18" width="30" height="22" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.5" />
      <rect x="23" y="16" width="32" height="3" fill="var(--brand)" />
      <path d="M58 44c-4 0-7-4-7-9s3-9 7-9 7 4 7 9-3 9-7 9Z" fill="var(--ink-muted)" opacity="0.4" />
      <path d="M53 28 51 22M63 28l2-6" stroke="var(--ink-muted)" strokeWidth="0.6" />
      <path d="M60 44v6M56 50h10" stroke="var(--ink-muted)" strokeWidth="0.6" />
      <path d="M24 14V8M54 14V8" stroke="var(--brand)" strokeWidth="0.5" />
      <Label x="39" y="52">High shelf</Label>
      <Label x="64" y="22">Lid stays on</Label>
      <Label x="50" y="69" anchor="middle">No trailing leaves within reach</Label>
    </Frame>
  );
}


function FoodWeb({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Different jobs, same direction"}
      caption={caption ?? "Springtails work on fine mould and detritus. Isopods process larger leaf litter. Neither replaces the conditions that keep the substrate aerobic."}
      label="Diagram of a terrarium food web with springtails, isopods and microfauna processing mould, leaf litter and detritus."
    >
      <rect x="8" y="18" width="24" height="14" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <Label x="20" y="24" anchor="middle">Springtails</Label>
      <Label x="20" y="29" anchor="middle">fine mould</Label>
      <rect x="38" y="18" width="24" height="14" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <Label x="50" y="24" anchor="middle">Isopods</Label>
      <Label x="50" y="29" anchor="middle">leaf litter</Label>
      <rect x="68" y="18" width="24" height="14" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <Label x="80" y="24" anchor="middle">Microfauna</Label>
      <Label x="80" y="29" anchor="middle">bacteria</Label>
      <path d="M20 32v10M50 32v10M80 32v10" stroke="var(--data-cool)" strokeWidth="0.5" markerEnd="url(#food-arrow)" />
      <rect x="8" y="46" width="84" height="8" fill="var(--warm)" opacity="0.25" />
      <Label x="50" y="51" anchor="middle">Dead organic matter</Label>
      <path d="M20 54c0 8 30 8 30 0M80 54c0 8-30 8-30 0" stroke="var(--leaf)" strokeWidth="0.5" fill="none" markerEnd="url(#food-arrow)" />
      <defs>
        <marker id="food-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="50" y="69" anchor="middle">A crew processes waste; it does not add oxygen</Label>
    </Frame>
  );
}

function BioactiveVsSterile({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Bioactive is not automatically better"}
      caption={caption ?? "A living substrate can process waste and support a cleanup crew. A sterile build is easier to inspect and has fewer pests. The right choice depends on the container and the keeper."}
      label="Two-column comparison of a bioactive terrarium with microfauna and leaf litter and a sterile terrarium with clean substrate."
    >
      <Label x="25" y="10" anchor="middle">Bioactive</Label>
      <Label x="75" y="10" anchor="middle">Sterile</Label>
      <rect x="8" y="16" width="34" height="42" rx="2" fill="var(--warm)" opacity="0.2" stroke="var(--line)" strokeWidth="0.4" />
      <rect x="58" y="16" width="34" height="42" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.4" />
      <g fill="var(--leaf)">
        <circle cx="18" cy="24" r="1.2" />
        <circle cx="25" cy="28" r="1" />
        <circle cx="32" cy="23" r="1.1" />
        <circle cx="22" cy="36" r="1" />
      </g>
      <Label x="25" y="46" anchor="middle">Leaf litter</Label>
      <Label x="25" y="52" anchor="middle">Microfauna</Label>
      <Label x="75" y="46" anchor="middle">Clean mix</Label>
      <Label x="75" y="52" anchor="middle">Manual care</Label>
      <Label x="25" y="66" anchor="middle">More stable, more moving parts</Label>
      <Label x="75" y="66" anchor="middle">Easier to inspect, less alive</Label>
    </Frame>
  );
}

function WaterPaths({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Misting wets the surface; watering reaches the roots"}
      caption={caption ?? "A spray bottle changes humidity and leaf surface moisture. Water poured into the substrate reaches the root zone. Using one as the other is a common mistake."}
      label="Two-panel comparison of misting the leaf surface and watering the root zone of a terrarium."
    >
      <Label x="25" y="9" anchor="middle">Misting</Label>
      <rect x="8" y="16" width="34" height="40" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <path d="M18 22v-6M22 24v-7M26 22v-6" stroke="var(--data-humidity)" strokeWidth="0.5" markerEnd="url(#mist-arrow)" />
      <path d="M12 28c6-3 16-3 26 0" stroke="var(--leaf)" strokeWidth="0.6" fill="none" />
      <path d="M12 44h26v8H12Z" fill="var(--warm)" opacity="0.3" />
      <Label x="25" y="62" anchor="middle">Surface + humidity</Label>

      <Label x="75" y="9" anchor="middle">Watering</Label>
      <rect x="58" y="16" width="34" height="40" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <path d="M70 22v18" stroke="var(--data-cool)" strokeWidth="0.8" markerEnd="url(#mist-arrow)" />
      <path d="M62 44h26v8H62Z" fill="var(--warm)" opacity="0.3" />
      <path d="M62 40h26" stroke="var(--data-cool)" strokeWidth="0.4" strokeDasharray="1 1" />
      <Label x="75" y="62" anchor="middle">Root zone</Label>
      <defs>
        <marker id="mist-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--data-cool)" />
        </marker>
      </defs>
      <Label x="50" y="69" anchor="middle">They are not interchangeable</Label>
    </Frame>
  );
}

function GlassVsAcrylic({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Glass and acrylic age differently"}
      caption={caption ?? "Glass stays clear and resists scratching, but it is heavy and brittle. Acrylic is lighter and warmer, but it scratches and can yellow under strong light."}
      label="Two-panel comparison of glass and acrylic terrarium materials with their trade-offs."
    >
      <Label x="25" y="10" anchor="middle">Glass</Label>
      <Label x="75" y="10" anchor="middle">Acrylic</Label>
      <rect x="8" y="16" width="34" height="36" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" />
      <rect x="58" y="16" width="34" height="36" rx="2" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.6" strokeDasharray="1.5 1" />
      <path d="M14 44h22v6H14ZM64 44h22v6H64Z" fill="var(--warm)" opacity="0.3" />
      <Label x="25" y="58" anchor="middle">Clear, heavy</Label>
      <Label x="25" y="64" anchor="middle">Scratch-resistant</Label>
      <Label x="75" y="58" anchor="middle">Light, warm</Label>
      <Label x="75" y="64" anchor="middle">Scratches, yellows</Label>
      <Label x="50" y="70" anchor="middle">Match the material to the room and the maintenance</Label>
    </Frame>
  );
}

function RebuildDecision({ title, caption }: { title?: string | null; caption?: string | null }) {
  return (
    <Frame
      title={title ?? "Rescue or rebuild? Follow the evidence"}
      caption={caption ?? "Smell, drainage, substrate age and plant survival decide the answer. If the lower layer is sour and the reservoir stays full, a rebuild is faster than another patch."}
      label="Decision tree for rescuing or rebuilding a terrarium based on smell, drainage, substrate age and plant survival."
    >
      <rect x="31" y="8" width="38" height="10" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <Label x="50" y="14" anchor="middle">Sour smell at depth?</Label>
      <path d="M50 18v10" stroke="var(--ink-muted)" strokeWidth="0.5" markerEnd="url(#decision-arrow)" />
      <rect x="31" y="28" width="38" height="10" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <Label x="50" y="34" anchor="middle">Reservoir stays full?</Label>
      <path d="M50 38v10" stroke="var(--ink-muted)" strokeWidth="0.5" markerEnd="url(#decision-arrow)" />
      <rect x="31" y="48" width="38" height="10" rx="2" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.5" />
      <Label x="50" y="54" anchor="middle">Most roots brown?</Label>
      <path d="M31 53H12V30" stroke="var(--danger)" strokeWidth="0.5" fill="none" markerEnd="url(#decision-arrow)" />
      <path d="M69 53h19V30" stroke="var(--brand)" strokeWidth="0.5" fill="none" markerEnd="url(#decision-arrow)" />
      <Label x="16" y="26" anchor="middle">Rebuild</Label>
      <Label x="84" y="26" anchor="middle">Rescue</Label>
      <defs>
        <marker id="decision-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 4 2 0 4z" fill="var(--ink-muted)" />
        </marker>
      </defs>
      <Label x="50" y="69" anchor="middle">One clear “yes” is enough to rebuild</Label>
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
    case "gnat-life-cycle":
      return <GnatLifeCycle title={title} caption={caption} />;
    case "mite-damage":
      return <MiteDamage title={title} caption={caption} />;
    case "root-health":
      return <RootHealth title={title} caption={caption} />;
    case "algae-vs-cyano":
      return <AlgaeVsCyano title={title} caption={caption} />;
    case "anaerobic-zones":
      return <AnaerobicZones title={title} caption={caption} />;
    case "particle-functions":
      return <ParticleFunctions title={title} caption={caption} />;
    case "charcoal-saturation":
      return <CharcoalSaturation title={title} caption={caption} />;
    case "abg-layers":
      return <AbgLayers title={title} caption={caption} />;
    case "coir-vs-peat":
      return <CoirVsPeat title={title} caption={caption} />;
    case "pruning-cut":
      return <PruningCut title={title} caption={caption} />;
    case "begonia-crown":
      return <BegoniaCrown title={title} caption={caption} />;
    case "bog-water-level":
      return <BogWaterLevel title={title} caption={caption} />;
    case "mossarium-section":
      return <MossariumSection title={title} caption={caption} />;
    case "bottle-tools":
      return <BottleTools title={title} caption={caption} />;
    case "desert-mounding":
      return <DesertMounding title={title} caption={caption} />;
    case "epiphyte-wall":
      return <EpiphyteWall title={title} caption={caption} />;
    case "waterline-section":
      return <WaterlineSection title={title} caption={caption} />;
    case "light-falloff":
      return <LightFalloff title={title} caption={caption} />;
    case "desk-light":
      return <DeskLight title={title} caption={caption} />;
    case "wicking":
      return <Wicking title={title} caption={caption} />;
    case "packing":
      return <Packing title={title} caption={caption} />;
    case "pet-barrier":
      return <PetBarrier title={title} caption={caption} />;
    case "food-web":
      return <FoodWeb title={title} caption={caption} />;
    case "bioactive-vs-sterile":
      return <BioactiveVsSterile title={title} caption={caption} />;
    case "water-paths":
      return <WaterPaths title={title} caption={caption} />;
    case "glass-vs-acrylic":
      return <GlassVsAcrylic title={title} caption={caption} />;
    case "rebuild-decision":
      return <RebuildDecision title={title} caption={caption} />;
    default:
      return null;
  }
}
