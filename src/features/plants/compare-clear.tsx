"use client";

import { useRouter } from "next/navigation";
import { useCompare } from "@/features/plants/compare-context";

export function CompareClearButton() {
  const { clear } = useCompare();
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        clear();
        router.push("/plants");
      }}
      className="inline-flex h-11 items-center border border-line bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-sunken"
    >
      Clear comparison
    </button>
  );
}
