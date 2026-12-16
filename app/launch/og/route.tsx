import { ImageResponse } from "next/og";

// The card for links shared while the countdown is up (WhatsApp, Facebook). Brand colours only.
export const runtime = "edge";
export const revalidate = 86400;

const LINES = ["GOING LIVE", "AT THE AGM"];
const NOTE = "Sat 19 Dec · 8:00 PM · North South University";

// Anton, fetched for just the letters on the card (as on the season cards).
async function anton(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Anton&text=${encodeURIComponent(text)}`, { next: { revalidate: 86400 } })).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url, { next: { revalidate: 86400 } })).arrayBuffer() : null;
  } catch {
    return null;
  }
}

function Mast({ left, size }: { left: number; size: number }) {
  return (
    <div style={{ position: "absolute", left, top: 46, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", width: size, padding: 6, gap: 5, background: "#13211f", border: "1px solid rgba(244,241,234,0.25)", borderRadius: 6 }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ width: (size - 30) / 4, height: 18, background: "#fffaf0", borderRadius: 3, display: "flex" }} />
        ))}
      </div>
      <div style={{ width: 6, height: 420, background: "#23413c", display: "flex" }} />
    </div>
  );
}

export async function GET() {
  const font = await anton(LINES.join("") + "nsusc.org");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg, #050d0c 0%, #0f2724 70%, #0f3a31 100%)", color: "#f4f1ea", fontFamily: "sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 620, height: 630, background: "radial-gradient(circle at 22% 14%, rgba(255,246,220,0.34), transparent 60%)", display: "flex" }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: 620, height: 630, background: "radial-gradient(circle at 78% 14%, rgba(255,246,220,0.34), transparent 60%)", display: "flex" }} />
        <Mast left={70} size={130} />
        <Mast left={1000} size={130} />
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 7, color: "#3fcfca" }}>THE NEW CLUB WEBSITE</div>
        <div style={{ display: "flex", fontFamily: font ? "Anton" : "sans-serif", fontSize: 148, lineHeight: 1.08, marginTop: 14 }}>{LINES[0]}</div>
        <div style={{ display: "flex", fontFamily: font ? "Anton" : "sans-serif", fontSize: 148, lineHeight: 1.08, color: "#3fcfca" }}>{LINES[1]}</div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 26, color: "rgba(244,241,234,0.85)" }}>{NOTE}</div>
        <div style={{ position: "absolute", bottom: 36, display: "flex", fontSize: 24, letterSpacing: 3, color: "rgba(244,241,234,0.7)" }}>nsusc.org</div>
      </div>
    ),
    { width: 1200, height: 630, fonts: font ? [{ name: "Anton", data: font, weight: 400, style: "normal" }] : undefined },
  );
}
