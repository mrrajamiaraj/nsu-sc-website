"use client";

const KEY = "nsusc-confetti";
const COLOURS = ["#3fcfca", "#f5f1e8", "#6fe0dc", "#efeae0"];

/**
 * A small burst of paper bits (600ms) from a point on screen: champions, results. Once per
 * session, never with reduced motion. Plain DOM + Web Animations, removed when done.
 */
export function confettiOnce(x: number, y: number) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (window.sessionStorage.getItem(KEY)) return;
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    // Storage blocked: still fine to show it.
  }
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:200;overflow:hidden";
  document.body.appendChild(layer);
  for (let i = 0; i < 26; i++) {
    const bit = document.createElement("span");
    const w = 4 + Math.random() * 5;
    bit.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w * (0.5 + Math.random())}px;background:${COLOURS[i % COLOURS.length]};border-radius:1px`;
    layer.appendChild(bit);
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 90;
    bit.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist + 40}px)) rotate(${Math.random() * 540 - 270}deg)`, opacity: 0 },
      ],
      { duration: 600, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" },
    );
  }
  window.setTimeout(() => layer.remove(), 700);
}
