// Fills in the Gazette's list blocks after sanitising: a story's <ul class="events"> gets
// each event's code and thumbnail, and <ul class="people"> gets each person's portrait,
// looked up from the item's own link (/events/<slug>, /members?person=<slug>).

import imageLoader from "@/lib/image-loader";

// A member portrait cut out of its background: shown whole (head at the top), not cropped.
export const isCutout = (src: string | null) => Boolean(src && /\/members\//.test(src));

export interface BlockLookups {
  events: Map<string, { code: string; image: string | null }>; // by event slug
  people: Map<string, { name: string; thumb: string | null }>; // by member slug
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unescapeAttr = (s: string) => s.replace(/&amp;/g, "&");

function fillItems(list: string, thumb: (href: string) => string | null, splitRole = false): string {
  return list.replace(/<li>(<a href="([^"]+)">[\s\S]*?)<\/li>/g, (whole, inner: string, href: string) => {
    const t = thumb(unescapeAttr(href));
    if (!t) return whole;
    // "Name: Role" sets as the name over the role (the colon stays for screen readers).
    const text = splitRole ? inner.replace(/<\/a>:\s*([\s\S]+)$/, '</a><span class="sr-only">: </span><span class="block-role">$1</span>') : inner;
    return `<li>${t}<span class="block-text">${text}</span></li>`;
  });
}

export function enrichBody(html: string, { events, people }: BlockLookups): string {
  return html
    .replace(/<ul class="events">[\s\S]*?<\/ul>/g, (list) =>
      fillItems(list, (href) => {
        const slug = href.match(/^\/events\/([a-z0-9-]+)/)?.[1];
        const event = slug ? events.get(slug) : undefined;
        if (!event) return null;
        const img = event.image ? `<img data-thumb src="${esc(imageLoader({ src: event.image, width: 160 }))}" alt="" width="64" height="64" loading="lazy" decoding="async">` : "";
        return `<a class="block-thumb" href="${esc(href)}" tabindex="-1" aria-hidden="true">${img}<span class="block-code">${esc(event.code)}</span></a>`;
      }),
    )
    .replace(/<ul class="people">[\s\S]*?<\/ul>/g, (list) =>
      fillItems(list, (href) => {
        const slug = href.match(/[?&]person=([a-z0-9-]+)/)?.[1];
        const person = slug ? people.get(slug) : undefined;
        if (!person) return null;
        const initials = person.name
          .replace(/^(mr|mrs|ms|dr|md)\.?\s+/i, "")
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase();
        const face = person.thumb ? `<img data-thumb src="${esc(person.thumb)}" alt="" width="88" height="88" loading="lazy" decoding="async">` : `<span class="block-initials">${esc(initials)}</span>`;
        return `<a class="block-face" href="${esc(href)}" tabindex="-1" aria-hidden="true">${face}</a>`;
      }, true),
    );
}

// ---- Print setting for a story's body

/** The story's top-level blocks (paragraphs, headings, quotes, lists, tables, boxes, images). */
export function topBlocks(html: string): string[] {
  return html.match(/<(p|h[1-6]|blockquote|ul|ol|table|aside|pre|figure|div)\b[^>]*>[\s\S]*?<\/\1>|<(?:img|hr)\b[^>]*>/g) ?? [];
}

/**
 * Sets a body the way the Gazette prints it: "DHAKA —" before the first paragraph, an end
 * mark (■) after the last one, and each results table in a ruled box titled "The results".
 */
export function printBody(html: string, place = "Dhaka"): string {
  const blocks = topBlocks(html);
  if (blocks.length === 0) return html;
  const paras = blocks.map((b, i) => (b.startsWith("<p") ? i : -1)).filter((i) => i >= 0);
  const first = paras[0] ?? -1;
  const last = paras[paras.length - 1] ?? -1;
  return blocks
    .map((block, i) => {
      let b = block;
      if (i === first) b = b.replace(/^<p>/, `<p><span class="gz-dateline">${esc(place)}: </span>`);
      if (i === last) b = b.replace(/<\/p>$/, '<span class="gz-end" aria-hidden="true"> ■</span></p>');
      if (b.startsWith("<table")) b = `<div class="gz-results"><p class="gz-results-title">The results</p>${b}</div>`;
      return b;
    })
    .join("");
}
