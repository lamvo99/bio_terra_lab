import type { SVGProps } from "react";

type IconName =
  | "leaf"
  | "rock"
  | "wood"
  | "tube"
  | "hide"
  | "bowl"
  | "bamboo"
  | "plus"
  | "minus"
  | "undo"
  | "redo"
  | "download"
  | "upload"
  | "grid"
  | "ruler"
  | "section"
  | "search"
  | "trash"
  | "copy"
  | "rotateLeft"
  | "rotateRight"
  | "center"
  | "up"
  | "down"
  | "check"
  | "warning"
  | "file"
  | "print"
  | "close"
  | "layers";

const PATHS: Record<IconName, string> = {
  leaf: "M20 3C9 2 3 6 4 13c1 7 10 8 13 2 2-4 3-12 3-12ZM4 21 15 9",
  rock: "M4 17 8 6l8-2 4 7-4 8-8 1-4-3Z",
  wood: "M3 16 16 3l5 5L8 21l-5-5Zm9-9 2 2m-6 2 2 2m-6 2 2 2",
  tube: "M7 4h10v16H7V4Zm0 4h10",
  hide: "M4 20V9a8 8 0 0 1 16 0v11H4Zm4-4h8",
  bowl: "M3 9h18l-2 6a5 5 0 0 1-4 3H9a5 5 0 0 1-4-3L3 9Z",
  bamboo: "M12 3v18m-3-14h6m-6 6h6m-6 6h6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  undo: "M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12",
  redo: "m15 5 5 5-5 5m5-5H10a6 6 0 0 0 0 12",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  upload: "M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6",
  grid: "M3 3h18v18H3V3Zm6 0v18m6-18v18M3 9h18M3 15h18",
  ruler: "m3 16 13-13 5 5L8 21l-5-5Zm9-9 2 2m-6 2 2 2m-6 2 2 2",
  section: "M4 4h16v16H4V4Zm0 11h16M8 4v16",
  search: "m21 21-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  copy: "M8 8h12v13H8V8ZM4 16H2V2h12v2",
  rotateLeft: "M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5",
  rotateRight: "M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5",
  center: "M12 3v4m0 10v4M3 12h4m10 0h4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  up: "M12 19V5m-6 6 6-6 6 6",
  down: "M12 5v14m6-6-6 6-6-6",
  check: "m5 12 4 4L19 6",
  warning: "M12 3 2 20h20L12 3Zm0 6v5m0 3v.5",
  file: "M6 2h8l4 4v16H6V2Zm8 0v5h5",
  print: "M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7v-7Z",
  close: "m6 6 12 12M6 18 18 6",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 17l9 5 9-5",
};

export function PlannerIcon({
  name,
  size = 18,
  ...props
}: { name: IconName; size?: number } & Omit<SVGProps<SVGSVGElement>, "name">) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export type { IconName };
