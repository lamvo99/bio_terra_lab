import { ImageResponse } from "next/og";

export const runtime = "nodejs";

function cleanText(value: string | null, fallback: string, maxLength: number): string {
  const normalized = (value ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  if (!normalized) return fallback;
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength - 2)}…` : normalized;
}

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = cleanText(searchParams.get("title"), "BioTerraLab", 96);
  const kind = cleanText(searchParams.get("kind"), "field record", 32);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0c1611",
          color: "#e4ede2",
          padding: "64px 72px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(to right, rgba(142,228,166,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(142,228,166,0.08) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 18, position: "relative" }}>
          <div
            style={{
              width: 44,
              height: 44,
              border: "1px solid #8ee4a6",
              borderRadius: "999px 999px 8px 8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8ee4a6",
              fontSize: 24,
            }}
          >
            ✦
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 26, letterSpacing: "-0.02em" }}>BioTerraLab</span>
            <span style={{ fontSize: 12, letterSpacing: "0.18em", color: "#9fb4a5", textTransform: "uppercase" }}>
              Living laboratory
            </span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, position: "relative", maxWidth: 980 }}>
          <span style={{ fontSize: 14, letterSpacing: "0.2em", color: "#8ee4a6", textTransform: "uppercase" }}>
            {kind}
          </span>
          <span
            style={{
              fontFamily: "Georgia, serif",
              fontSize: title.length > 52 ? 54 : 68,
              lineHeight: 1.04,
              letterSpacing: "-0.025em",
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(228,237,226,0.18)",
            paddingTop: 18,
            fontSize: 14,
            color: "#9fb4a5",
            position: "relative",
          }}
        >
          <span>botanical records · measured parameters · build notes</span>
          <span style={{ color: "#d58bff" }}>bioterralab.space</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    },
  );
}
