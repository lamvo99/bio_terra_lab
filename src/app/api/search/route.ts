import { NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { searchQuery } from "@/sanity/lib/queries";
import { firstIssue, searchQuerySchema } from "@/lib/validation";

const TYPES = [
  "plant",
  "material",
  "substrate",
  "terrariumType",
  "guide",
  "article",
  "scape",
  "problem",
  "glossaryTerm",
  "indoorGreenSpace",
];

const WINDOW_MS = 60_000;
const LIMIT = 40;
const MAX_TRACKED_CLIENTS = 5_000;
const hits = new Map<string, { count: number; resetAt: number }>();
let lastPrunedAt = 0;

function pruneExpired(now: number) {
  if (hits.size < MAX_TRACKED_CLIENTS || now - lastPrunedAt < WINDOW_MS) return;
  for (const [key, entry] of hits) {
    if (entry.resetAt <= now) hits.delete(key);
  }
  lastPrunedAt = now;
}

function rateLimit(key: string): boolean {
  const now = Date.now();
  pruneExpired(now);
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= LIMIT) return false;
  entry.count += 1;
  return true;
}

export async function GET(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (!rateLimit(ip)) {
    return NextResponse.json({ error: "Too many searches. Try again in a minute." }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse({ q: searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return NextResponse.json({ error: firstIssue(parsed.error), results: [] }, { status: 400 });
  }

  try {
    const results = await client.fetch(
      searchQuery,
      { q: `*${parsed.data.q}*`, types: TYPES },
      { next: { revalidate: 300, tags: ["sanity", "sanity:search"] } },
    );
    return NextResponse.json(
      { results },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
    );
  } catch (error) {
    console.error("Search query failed", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Search is temporarily unavailable.", results: [] },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
