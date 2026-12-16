"use client";

import { useEffect, useRef } from "react";
import s from "./launch.module.css";

/**
 * Everything small that moves, on one canvas: dust in the light, phone flashes in the crowd and
 * the ticker tape at zero. Stops when the tab is hidden.
 */
const PAPER = ["#3fcfca", "#6fe0dc", "#04a49f", "#f4f1ea", "#f4f1ea", "#fff6dc"];

export function Particles({ flashes, light, confetti }: { flashes: number; light: number; confetti: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ flashes, light, confetti });
  live.current = { flashes, light, confetti };

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    let w = 0;
    let h = 0;
    const size = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      g.setTransform(scale, 0, 0, scale, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const dust = Array.from({ length: w < 768 ? 16 : 44 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.6, 1.9), v: rnd(4, 14), sway: rnd(0, 6.3), a: rnd(0.15, 0.6) }));
    let pops: { x: number; y: number; t: number }[] = [];
    let paper: { x: number; y: number; vx: number; vy: number; w: number; h: number; turn: number; spin: number; flip: number; fspin: number; c: string; wait: number }[] = [];
    let burst = live.current.confetti;
    let frame = 0;
    let last = performance.now();

    const draw = (t: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const now = live.current;
      g.clearRect(0, 0, w, h);

      g.fillStyle = "#fff6dc";
      for (const d of dust) {
        d.y -= (d.v * dt) / h;
        d.sway += dt * 0.6;
        if (d.y < -0.02) d.y = 1.02;
        g.globalAlpha = d.a * (0.18 + now.light * 0.6) * (0.6 + 0.4 * Math.sin(d.sway * 2));
        g.beginPath();
        g.arc(d.x * w + Math.sin(d.sway) * 14, d.y * h, d.r, 0, 7);
        g.fill();
      }

      // Phone flashes, in the band of the picture where the crowd sits.
      if (Math.random() < now.flashes * dt) {
        const x = Math.random();
        const bowl = Math.abs(x - 0.5) * 2;
        pops.push({ x: x * w, y: h * (0.615 - bowl * bowl * 0.09 + Math.random() * (0.075 + bowl * 0.03)), t: 0 });
      }
      g.fillStyle = "#ffffff";
      pops = pops.filter((p) => (p.t += dt) < 0.24);
      for (const p of pops) {
        const k = 1 - p.t / 0.24;
        g.globalAlpha = k * 0.9;
        g.beginPath();
        g.arc(p.x, p.y, 1.1 + k * 1.3, 0, 7);
        g.fill();
        g.globalAlpha = k * 0.16;
        g.beginPath();
        g.arc(p.x, p.y, 9 * k + 3, 0, 7);
        g.fill();
      }

      if (now.confetti !== burst) {
        burst = now.confetti;
        if (burst > 0)
          paper = Array.from({ length: w < 768 ? 150 : 400 }, () => ({
            x: rnd(-0.05, 1.05) * w,
            y: rnd(-0.5, -0.02) * h,
            vx: rnd(-40, 40),
            vy: rnd(0.3, 0.75) * h,
            w: rnd(5, 10),
            h: rnd(9, 20),
            turn: rnd(0, 6.3),
            spin: rnd(-4, 4),
            flip: rnd(0, 6.3),
            fspin: rnd(4, 11),
            c: PAPER[Math.floor(Math.random() * PAPER.length)],
            wait: rnd(0, 0.5),
          }));
      }
      if (paper.length) {
        g.globalAlpha = 1;
        for (const p of paper) {
          if ((p.wait -= dt) > 0) continue;
          p.vy += (h * 0.34 - p.vy) * dt * 0.9; // paper soon falls at its own pace
          p.x += (p.vx + Math.sin(p.flip * 0.7) * 50) * dt;
          p.y += p.vy * dt;
          p.turn += p.spin * dt;
          p.flip += p.fspin * dt;
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.turn);
          g.scale(1, Math.cos(p.flip));
          g.fillStyle = p.c;
          g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          g.restore();
        }
        paper = paper.filter((p) => p.y < h + 30);
      }
      g.globalAlpha = 1;
    };
    frame = requestAnimationFrame(draw);
    const onVis = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={s.particles} />;
}
