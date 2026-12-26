// The checks that run inside a page (qa/audit.mjs, and parts of the Playwright suite). Playwright
// sends this function to the browser as text, so it can't use anything from outside itself.

/** Scrolls through the page like a reader, then looks at everything on it. */
export async function inspect({ touch, exempt = "", minText = 14 }) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const root = document.scrollingElement;
  const vw = document.documentElement.clientWidth;
  const vh = innerHeight;
  const style = (el) => getComputedStyle(el);
  const name = (el) => {
    const label = (el.getAttribute?.("aria-label") || el.textContent || el.getAttribute?.("alt") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : cls ? `.${cls}` : ""}${label ? ` "${label}"` : ""}`;
  };
  const hidden = (el) => !el.isConnected || style(el).visibility === "hidden" || Boolean(el.closest("[aria-hidden=true], .sr-only, [inert], template, noscript"));
  const opacity = (el) => {
    let o = 1;
    for (let a = el; a; a = a.parentElement) o *= parseFloat(style(a).opacity);
    return o;
  };
  /** The nearest ancestor that cuts `el` off, and whether a finger can scroll it. */
  const clipper = (el) => {
    let fixed = style(el).position === "fixed";
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      if (fixed) return null;
      const s = style(a);
      if (/(hidden|clip|auto|scroll)/.test(`${s.overflowX} ${s.overflowY}`) && a !== document.body) return { box: a, scrolls: /(auto|scroll)/.test(`${s.overflowX} ${s.overflowY}`) };
      fixed = s.position === "fixed";
    }
    return null;
  };
  const inScroller = (el) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (/(auto|scroll)/.test(style(a).overflowX) && a.scrollWidth > a.clientWidth + 1) return true;
    return false;
  };

  const CONTROLS = "a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary";
  const controls = new Map(); // control -> covered every time it was in the middle of the screen
  const go = (y) => scrollTo({ top: y, behavior: "instant" });
  const step = Math.max(200, Math.round(vh * 0.6));
  for (let y = 0, n = 0; n < 140; y += step, n++) {
    go(y);
    await wait(90);
    if (touch) {
      for (const el of document.querySelectorAll(CONTROLS)) {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        if (!r.width || !r.height || x < 0 || x > vw || cy < Math.min(100, vh * 0.25) || cy > vh - 24 || controls.get(el) === false || hidden(el)) continue;
        const c = clipper(el)?.box.getBoundingClientRect();
        if (c && (x < c.left || x > c.right || cy < c.top || cy > c.bottom)) continue;
        const top = document.elementFromPoint(x, cy);
        const mine = !top || el.contains(top) || top.contains(el) || (el.id && top.closest(`label[for="${CSS.escape(el.id)}"]`));
        controls.set(el, mine ? false : name(top.closest(CONTROLS) ?? top));
      }
    }
    if (y + vh >= root.scrollHeight) break;
  }
  await wait(500);

  const out = { vw, sw: root.scrollWidth, overflow: root.scrollWidth > vw + 1, over: [], cut: [], clipped: [], smallText: [], small: [], covered: [], images: [], invisible: [], inputs: [], stickyBroken: [] };
  const add = (key, value) => out[key].length < 40 && !out[key].includes(value) && out[key].push(value);

  // Sideways scroll: the outermost elements that stick out.
  if (out.overflow) {
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > vw + 1 && style(el).position !== "fixed" && !clipper(el) && !out.over.some((o) => o.el === name(el))) out.over.push({ el: name(el), right: Math.round(r.right) });
      if (out.over.length > 5) break;
    }
  }

  // Text: off the side of the screen, cut by its box, too small to read, or never faded in.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim().replace(/\s+/g, " ");
    const el = node.parentElement;
    if (text.length < 2 || !el || /^(SCRIPT|STYLE|OPTION|TITLE|TEXT|TSPAN|NOSCRIPT)$/i.test(el.tagName) || hidden(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const s = style(el);
    const what = `${el.tagName.toLowerCase()} "${text.slice(0, 44)}"`;
    if (opacity(el) < 0.12) {
      add("invisible", what);
      continue;
    }
    const clip = clipper(el);
    if (!clip && (r.right > vw + 2 || r.left < -2)) add("cut", `${what} ${Math.round(r.left)}..${Math.round(r.right)} of ${vw}`);
    const clamped = [el, el.parentElement].some((e) => e && (style(e).textOverflow === "ellipsis" || style(e).webkitLineClamp !== "none"));
    if (clip && !clip.scrolls && !clamped) {
      const b = clip.box.getBoundingClientRect();
      const seen = Math.min(r.right, b.right) - Math.max(r.left, b.left) > 4 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 4;
      // Line boxes are taller than the letters: allow a fifth of the font size.
      const slack = parseFloat(s.fontSize) * 0.22 + 1;
      if (seen && (r.right > b.right + 2 || r.left < b.left - 2 || r.bottom > b.bottom + slack || r.top < b.top - slack))
        add("clipped", `${what} by ${Math.round(Math.max(r.right - b.right, b.left - r.left, r.bottom - b.bottom, b.top - r.top))}px`);
    }
    if (text.length >= 45 && parseFloat(s.fontSize) < minText - 0.05) add("smallText", `${what} ${parseFloat(s.fontSize)}px`);
  }

  // Tap targets: size (an invisible ::after hit area counts), and anything lying on top of them.
  const box = (el) => {
    const r = el.getBoundingClientRect();
    const a = getComputedStyle(el, "::after");
    if (a.content === "none" || a.position !== "absolute") return { w: r.width, h: r.height };
    return { w: Math.max(r.width, parseFloat(a.width) || 0), h: Math.max(r.height, parseFloat(a.height) || 0) };
  };
  if (touch) {
    out.smallCount = 0;
    for (const el of document.querySelectorAll(CONTROLS)) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || hidden(el) || (exempt && el.matches(exempt)) || (el.tagName === "INPUT" && /^(checkbox|radio)$/.test(el.type) && el.closest("label"))) continue;
      const s = style(el);
      // Links inside a sentence are exempt (WCAG 2.5.8, inline).
      if (el.tagName === "A" && s.display === "inline" && /^(P|LI|SPAN|DD|TD|FIGCAPTION|CITE|EM|STRONG)$/.test(el.parentElement?.tagName ?? "")) continue;
      const { w, h } = box(el);
      if (w < 43.5 || h < 43.5) {
        out.smallCount++;
        add("small", `${name(el)} ${Math.round(w)}×${Math.round(h)}`);
      }
    }
    for (const [el, by] of controls) if (by && el.isConnected) add("covered", `${name(el)} under ${by}`);
  }

  // Photos: missing, stretched, blurry, or much bigger than the screen needs.
  const dpr = devicePixelRatio;
  // With srcset, naturalWidth is the slot's width, not the file's: ask the file itself.
  const files = new Map();
  await Promise.all(
    [...new Set([...document.images].filter((i) => i.complete && i.naturalWidth).map((i) => i.currentSrc))].map(async (src) => {
      const probe = new Image();
      probe.src = src;
      await Promise.race([probe.decode().catch(() => {}), wait(4000)]);
      if (probe.naturalWidth) files.set(src, [probe.naturalWidth, probe.naturalHeight]);
    }),
  );
  for (const img of document.images) {
    const r = img.getBoundingClientRect();
    if (r.width < 24 || r.height < 24 || style(img).visibility === "hidden") continue;
    const src = (img.currentSrc || img.src).split("/").pop().slice(0, 60);
    if (!img.complete || !img.naturalWidth) {
      if (img.loading !== "lazy" || (!inScroller(img) && opacity(img) > 0.1)) add("images", `missing: ${src} ${Math.round(r.width)}×${Math.round(r.height)}`);
      continue;
    }
    if (/\.svg|data:image\/svg/.test(img.currentSrc)) continue;
    // offsetWidth: the size before any rotation or zoom.
    const [w, h] = [img.offsetWidth || r.width, img.offsetHeight || r.height];
    const fit = style(img).objectFit;
    const [nw, nh] = files.get(img.currentSrc) ?? [img.naturalWidth, img.naturalHeight];
    if (fit === "fill" && Math.abs(w / h / (nw / nh) - 1) > 0.04) add("images", `stretched: ${src} ${Math.round(w)}×${Math.round(h)} from ${nw}×${nh}`);
    const scale = fit === "cover" ? Math.max(w / nw, h / nh) : fit === "contain" || fit === "scale-down" ? Math.min(w / nw, h / nh) : w / nw;
    // Each file pixel covers scale * dpr screen pixels; past 2.2 it shows.
    if (scale * dpr > 2.2 && w > 60 && opacity(img) > 0.3 && !/blur\(/.test(style(img).filter)) add("images", `blurry: ${src} ${(scale * dpr).toFixed(1)}x too small (${Math.round(w)}×${Math.round(h)} box, ${nw}×${nh} file)`);
    if (nw > 1000 && 1 / (scale * dpr) > 1.9) add("images", `too big: ${src} ${nw}px for a ${Math.round(w)}px box`);
  }

  for (const el of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea")) {
    if (parseFloat(style(el).fontSize) < 16) add("inputs", `${name(el)} ${style(el).fontSize}`);
  }
  // position: sticky stops working under an ancestor that hides overflow (clip is fine).
  for (const el of document.querySelectorAll("*")) {
    if (style(el).position !== "sticky") continue;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = style(a);
      if (/(hidden|auto|scroll)/.test(s.overflowY) || /(hidden|auto|scroll)/.test(s.overflowX)) {
        if (!/(auto|scroll)/.test(s.overflowY + s.overflowX)) add("stickyBroken", name(el));
        break;
      }
    }
  }
  go(0);
  return out;
}
