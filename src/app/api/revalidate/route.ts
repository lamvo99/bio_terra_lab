import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { revalidatePayloadSchema } from "@/lib/validation";
import { tagsForType } from "@/lib/sanity/fetch";

export const dynamic = "force-dynamic";

const COLLECTION_PATHS: Record<string, string> = {
  plant: "/plants",
  material: "/materials",
  substrate: "/substrates",
  terrariumType: "/terrarium-types",
  scape: "/scapes",
  problem: "/problems",
  guide: "/guides",
  article: "/blog",
  glossaryTerm: "/glossary",
  indoorGreenSpace: "/indoor-green-spaces",
  tool: "/tools",
  siteSettings: "/",
};

function safeEqual(received: string, expected: string): boolean {
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function authorised(request: Request): boolean {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return false;

  const header = request.headers.get("x-bioterralab-secret");
  if (header && safeEqual(header, secret)) return true;

  const authorization = request.headers.get("authorization");
  if (authorization?.startsWith("Bearer ")) {
    return safeEqual(authorization.slice(7), secret);
  }
  return false;
}

export async function POST(request: Request) {
  if (!authorised(request)) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = revalidatePayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { _type, slug } = parsed.data;
  const typeTags = tagsForType(_type);
  if (typeTags.length === 0) {
    return NextResponse.json({ error: `Unsupported document type: ${_type}` }, { status: 400 });
  }

  // Almost every public Sanity query carries the shared "sanity" tag (see
  // sanityFetch and /api/search). Clearing it as well as the type tags keeps
  // cross-referenced pages and long-TTL ISR pages fresh without needing a
  // short revalidate window on every route.
  revalidateTag("sanity");
  for (const tag of typeTags) revalidateTag(tag);
  revalidatePath("/");

  const collection = COLLECTION_PATHS[_type];
  if (collection) {
    revalidatePath(collection);
    if (slug?.current) {
      revalidatePath(`${collection === "/" ? "" : collection}/${slug.current}`);
    }
  }

  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");

  return NextResponse.json({
    revalidated: true,
    type: _type,
    slug: slug?.current ?? null,
    tags: typeTags,
    at: new Date().toISOString(),
  });
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}
