import { ImageResponse } from "next/og";
import { sportLabel } from "@/lib/events-hub";
import { seasonLabel } from "@/lib/events-series";
import { resultRows } from "@/lib/season-view";
import { loadHub } from "../../hub";

// /events/<series>/<season>/og: the share card for a season (code wordmark, season and the
// champions), so a link shared on Facebook or WhatsApp shows who won. Brand colours only.
const size = { width: 1200, height: 630 };
export const revalidate = 86400;
// Edge: next/og's renderer crashes the Node runtime in development on Windows.
export const runtime = "edge";

// Anton, fetched for just the letters on the card (Google Fonts serves TTF to a plain fetch).
async function anton(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Anton&text=${encodeURIComponent(text)}`, { next: { revalidate: 86400 } })).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url, { next: { revalidate: 86400 } })).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function GET(
  _req: Request,
  props: { params: Promise<{ slug: string; season: string }> }
) {
  const params = await props.params;
  const { series } = await loadHub();
  const s = series.find((x) => x.slug === params.slug);
  const e = s?.seasons.find((x) => x.seasonSlug === params.season) ?? s?.seasons[s.seasons.length - 1];
  const code = e?.code ?? "NSU SC";
  const name = e?.series.name ?? "NSU Games & Sports Club";
  const label = e ? seasonLabel(e) : "";
  const rows = e ? resultRows(e).filter((r) => r.champion).slice(0, 4) : [];
  const meta = e ? [sportLabel(e.sport), e.venue].filter(Boolean).join(" · ") : "";
  const text = `${code}${name}${label}${meta}${rows.map((r) => `${r.category ?? "Champions"}${r.champion}`).join("")}CHAMPIONSRESULTSNSU GAMES & SPORTS CLUB0123456789·'`;
  const font = await anton(text.toUpperCase() + text);
  const display = font ? "Anton" : "sans-serif";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 64px", background: "#0b1a18", color: "#f5f1e8", fontFamily: "sans-serif", position: "relative" }}>
        {/* Pitch markings. */}
        <div style={{ position: "absolute", right: -120, bottom: -160, width: 520, height: 520, borderRadius: 9999, border: "2px solid rgba(245,241,232,0.07)", display: "flex" }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 12, background: "#3fcfca", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "rgba(245,241,232,0.6)", textTransform: "uppercase" }}>
            {[label, meta].filter(Boolean).join("  ·  ")}
          </div>
          <div style={{ display: "flex", fontFamily: display, fontSize: 150, lineHeight: 0.9, marginTop: 18, color: "#f5f1e8" }}>{code}</div>
          <div style={{ display: "flex", fontFamily: display, fontSize: 44, marginTop: 10, color: "#3fcfca", textTransform: "uppercase" }}>{name}</div>
        </div>

        {rows.length > 0 ? (
          <div style={{ display: "flex", gap: 12 }}>
            {rows.map((r) => (
              <div key={r.category ?? "c"} style={{ display: "flex", flexDirection: "column", flex: 1, padding: "14px 18px", border: "1px solid rgba(245,241,232,0.18)", borderRadius: 12, background: "#0f2724", minWidth: 0 }}>
                <div style={{ display: "flex", fontSize: 18, letterSpacing: 3, color: "rgba(245,241,232,0.6)", textTransform: "uppercase" }}>{r.category ?? "Champions"}</div>
                <div style={{ display: "flex", fontFamily: display, fontSize: rows.length > 3 ? 26 : 34, marginTop: 4, textTransform: "uppercase" }}>{r.champion}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 28, color: "rgba(245,241,232,0.7)" }}>NSU Games &amp; Sports Club</div>
        )}
      </div>
    ),
    { ...size, ...(font ? { fonts: [{ name: "Anton", data: font, weight: 400 as const, style: "normal" as const }] } : {}) },
  );
}
