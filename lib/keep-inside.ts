/**
 * Slides a floating label or card sideways until all of it can be seen: inside the screen, and
 * inside any ancestor that clips. It is centred on its control with a transform, so the nudge
 * goes on margin-left. Call it when the label shows.
 */
export function keepInside(el: HTMLElement | null, room = 8) {
  if (!el) return;
  el.style.marginLeft = "";
  let left = 0;
  let right = document.documentElement.clientWidth;
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    if (getComputedStyle(box).overflowX === "visible") continue;
    const r = box.getBoundingClientRect();
    left = Math.max(left, r.left);
    right = Math.min(right, r.right);
  }
  const r = el.getBoundingClientRect();
  const nudge = r.left < left + room ? left + room - r.left : r.right > right - room ? right - room - r.right : 0;
  if (nudge) el.style.marginLeft = `${Math.round(nudge)}px`;
}
