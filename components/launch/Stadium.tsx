import { memo, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import s from "./launch.module.css";

/**
 * The night stadium: sky, stands, pitch and four floodlight masts. Drawing only; what's lit comes
 * in as props. Ten lamp banks across the masts (3, 2, 2, 3), so the launch count can switch on
 * one a second, spread around the ground instead of mast by mast.
 */
export type Glow = "off" | "faint" | "warm" | "standby" | "on";

const MASTS = [
  { id: "nl", banks: [0, 4, 8], lean: -24 },
  { id: "fl", banks: [2, 6], lean: -13 },
  { id: "fr", banks: [3, 7], lean: 13 },
  { id: "nr", banks: [1, 5, 9], lean: 24 },
] as const;

const LAMPS = [0, 1, 2, 3, 4];

function Mast({ id, banks, lean, glow, beams }: { id: string; banks: readonly number[]; lean: number; glow: Glow[]; beams: boolean }) {
  const height = 12 + banks.length * 20;
  return (
    <div className={s.mast} data-mast={id}>
      {banks.map((bank, row) => (
        <span
          key={bank}
          className={s.cone}
          data-glow={glow[bank]}
          data-beam={beams || glow[bank] === "on" || glow[bank] === "standby" ? "" : undefined}
          data-row={row}
          style={{ "--lean": `${-lean + (row - 1) * 7}deg`, "--sway": `${(bank % 3) * 1.1 + 5.5}s` } as CSSProperties}
        />
      ))}
      <svg className={s.pole} viewBox="0 0 40 400" preserveAspectRatio="none">
        <path d="M14 0 L8 400 M26 0 L32 400" />
        <path className={s.lattice} d={Array.from({ length: 13 }, (_, i) => `M${14 - i * 0.45} ${i * 31} L${26.5 + i * 0.45} ${(i + 1) * 31} M${26 + i * 0.45} ${i * 31} L${13.5 - i * 0.45} ${(i + 1) * 31}`).join(" ")} />
      </svg>
      <div className={s.head}>
        {banks.map((bank) => (
          <span key={bank} className={s.flare} data-glow={glow[bank]} />
        ))}
        <svg viewBox={`0 0 120 ${height}`} style={{ aspectRatio: `120 / ${height}` }}>
          <rect className={s.frame} x="1" y="1" width="118" height={height - 2} rx="5" />
          {banks.map((bank, row) => (
            <g key={bank}>
              {LAMPS.map((n) => (
                <g key={n}>
                  <rect className={s.lamp} x={8 + n * 21.4} y={8 + row * 20} width="18" height="15" rx="3" />
                  <rect className={s.lit} data-glow={glow[bank]} style={{ "--i": (n * 2) % 5 } as CSSProperties} x={8 + n * 21.4} y={8 + row * 20} width="18" height="15" rx="3" />
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

// The crowd: fixed pseudo-random dots, the same on the server and in the browser.
const CROWD = (() => {
  let seed = 1995;
  const r = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const rows: string[] = [];
  for (let row = 0; row < 9; row++) {
    let d = "";
    for (let x = 0; x < 1600; x += 11) {
      if (r() < 0.24) continue;
      const bowl = Math.abs(x - 800) / 800;
      const y = 178 - bowl * bowl * 92 + row * (8.5 + bowl * 4);
      d += `M${(x + r() * 6).toFixed(0)} ${(y + r() * 3).toFixed(1)}h.01`;
    }
    rows.push(d);
  }
  return rows;
})();

export const Stadium = memo(function Stadium({ glow, beams, children }: { glow: Glow[]; beams: boolean; children?: React.ReactNode }) {
  return (
    <div aria-hidden className={s.scenery}>
      <div className={cn(s.layer, s.sky)} data-depth="far">
        <span className={s.stars} />
        <span className={s.skyLit} />
      </div>

      <div className={cn(s.layer, s.back)} data-depth="mid">
        <svg className={s.stands} viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="ln-bowl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#12312d" />
              <stop offset="1" stopColor="#07110f" />
            </linearGradient>
            <linearGradient id="ln-roof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#17413c" />
              <stop offset="1" stopColor="#0a1c19" />
            </linearGradient>
          </defs>
          {/* Upper tier and its roof, curving up at both ends */}
          <path fill="url(#ln-bowl)" d="M0 60 C280 118 520 158 800 160 C1080 158 1320 118 1600 60 L1600 420 L0 420Z" />
          <path fill="url(#ln-roof)" d="M0 18 C280 92 520 140 800 143 C1080 140 1320 92 1600 18 L1600 46 C1320 112 1080 151 800 153 C520 151 280 112 0 46Z" />
          <path className={s.rim} d="M0 18 C280 92 520 140 800 143 C1080 140 1320 92 1600 18" />
          <g className={s.crowd}>
            {CROWD.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          {/* The walkway between the tiers, and the advertising boards at the pitch */}
          <path className={s.ledge} d="M0 236 C300 258 540 272 800 273 C1060 272 1300 258 1600 236" />
          <path fill="#081512" d="M0 250 C300 270 540 283 800 284 C1060 283 1300 270 1600 250 L1600 420 L0 420Z" />
          <path className={s.boards} d="M0 296 C300 305 540 309 800 309 C1060 309 1300 305 1600 296" />
        </svg>
      </div>

      <div className={cn(s.layer, s.masts)} data-depth="mid">
        {MASTS.map((m) => (
          <Mast key={m.id} {...m} glow={glow} beams={beams} />
        ))}
      </div>

      <div className={cn(s.layer, s.ground)} data-depth="near">
        <svg className={s.pitch} viewBox="0 0 1600 360" preserveAspectRatio="xMidYMin slice">
          <defs>
            <linearGradient id="ln-grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c2a24" />
              <stop offset="1" stopColor="#0f3a31" />
            </linearGradient>
          </defs>
          <rect width="1600" height="360" fill="url(#ln-grass)" />
          {/* Mown stripes, running to a vanishing point behind the far stand */}
          {Array.from({ length: 9 }, (_, i) => {
            const a = -1500 + i * 520;
            return <path key={i} className={s.mown} d={`M${800 + (a - 800) * 0.36} 0 L${800 + (a + 260 - 800) * 0.36} 0 L${a + 260} 360 L${a} 360Z`} />;
          })}
          <g className={s.chalk}>
            <path d="M-400 16 H2000" />
            <path d="M800 16 V360" />
            <ellipse cx="800" cy="150" rx="250" ry="64" />
            <ellipse cx="800" cy="150" rx="5" ry="2" />
            <path d="M0 74 H210 L60 250 H-400 M1600 74 H1390 L1540 250 H2000" />
          </g>
        </svg>
        <span className={s.pool} />
      </div>
      {children}
      <svg className={s.grain}>
        <filter id="ln-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ln-grain)" />
      </svg>
    </div>
  );
});
