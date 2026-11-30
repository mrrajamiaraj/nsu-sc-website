import sanitize from "sanitize-html";

// Allows the markup the admin rich-text editor (TipTap StarterKit + Image + Link) produces.
// Pure JS, so it runs in serverless functions (jsdom-based sanitizers don't on Vercel).
const OPTIONS: sanitize.IOptions = {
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
  allowedSchemesByTag: { img: ["http", "https"] },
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
