import sanitize from "sanitize-html";

const MEDIA_HOSTS = [process.env.R2_PUBLIC_URL, process.env.NEXT_PUBLIC_MEDIA_URL, "https://media.nsusc.org"]
  .filter((u): u is string => Boolean(u))
  .map((u) => new URL(u).hostname);

/** A picture from the site's own photo storage, or a file of the site ("/crest.png"). */
function ownImage(src: string | undefined): boolean {
  if (!src) return false;
  if (/^\/(?![\/\\])/.test(src)) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && MEDIA_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}

// Allows the markup the admin rich-text editor (TipTap StarterKit + Image + Link) produces.
// Pure JS, so it runs in serverless functions (jsdom-based sanitizers don't on Vercel).
const OPTIONS: sanitize.IOptions = {
  // Pictures only from the site itself: another host would see every reader's address.
  exclusiveFilter: (frame) => frame.tag === "img" && !ownImage(frame.attribs.src),
  allowedTags: [
    "p", "br", "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "b", "em", "i", "u", "s", "code", "pre", "blockquote",
    "ul", "ol", "li", "hr", "a", "img",
    // Gazette story blocks: results tables and callouts.
    "table", "thead", "tbody", "tr", "th", "td", "aside",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "title"],
    ol: ["start"],
    ul: ["class"],
    aside: ["class"],
    th: ["scope"],
  },
  // Lists of events or people (the site adds thumbnails) and the callout box.
  allowedClasses: { ul: ["events", "people"], aside: ["callout"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"] },
  // A link opening a new tab can't reach back into this page (S-08).
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.target === "_blank" ? { ...attribs, rel: "noopener noreferrer" } : attribs,
    }),
  },
};

export function sanitizeHtml(html: string) {
  return sanitize(html, OPTIONS);
}

// True when the HTML shows something: text or an image. The editor saves an emptied
// post as "<p></p>", and seeded posts have no body at all; neither counts.
export function hasVisibleContent(html: string | null | undefined): boolean {
  if (!html) return false;
  if (/<img\b/i.test(html)) return true;
  return sanitize(html, { allowedTags: [], allowedAttributes: {} }).replace(/&nbsp;|\s/g, "").length > 0;
}
