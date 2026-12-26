// What the phone and browser checks share: the pages, the screen sizes, and the guard that keeps
// a test from writing anything. Used by qa/audit.mjs and by the Playwright suite (qa/e2e).

/** The pages every run covers (one of each kind). */
export const CORE = [
  "/",
  "/events",
  "/events/ncc",
  "/events/ncc/2026",
  "/events/ncc/2019",
  "/teams",
  "/teams/football-men",
  "/achievements",
  "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026",
  "/about",
  "/alumni",
  "/members",
  "/blog",
  "/blog/mridul-futsal-league-bangladesh-2026",
  "/contact",
];
/** Signed-out admin pages. They are only looked at: no test submits their forms. */
export const SIGNED_OUT = ["/admin/login", "/admin/forgot-password", "/admin/request-access"];
/** Everything else: each squad, more reports and stories, the countdown, the 404 page, an old link. */
export const REST = [
  ...["football-women", "cricket-men", "cricket-women", "badminton-men", "badminton-women", "handball-men", "handball-women", "table-tennis-men", "table-tennis-women", "volleyball-men", "volleyball-women", "chess"].map((t) => `/teams/${t}`),
  "/achievements/runners-up-bsl-inter-university-futsal-2024",
  "/achievements/hat-trick-champions-intra-nsu-football-1997",
  "/blog/meet-the-panel-2025-26",
  "/blog/2026-events-in-review",
  "/launch",
  "/no-such-page",
  "/events/882397d2-9114-46da-8c66-69669e3f79d3", // redirects to /events/nbl/2026
];
export const ALL = [...CORE, ...REST, ...SIGNED_OUT];

/**
 * Controls allowed to be smaller than 44px:
 * - the contact and alumni-update forms are sentences with their blanks set in the text
 *   (WCAG 2.5.8, inline);
 * - the alumni relay track, whose segments are each panel's term (the arrows and the strip under
 *   it are the large-target way), and the event dots on the homepage clock (the calendar under
 *   it lists the same events): a bigger hit area would cover the next one.
 */
export const TAP_EXEMPT = "input[id^=contact-], button#contact-topic, input[id^=u-], select[id^=u-], [data-relay-leg], [data-clock-pip]";

const sizes = (list) => list.trim().split(/\s+/).map((s) => ({ name: s, width: Number(s.split("x")[0]), height: Number(s.split("x")[1]) }));
export const SIZES = {
  portrait: sizes("320x568 344x882 360x640 360x800 375x667 375x812 384x832 390x844 393x852 402x874 412x915 414x896 420x912 428x926 430x932 440x956 448x997"),
  foldable: sizes("466x678 669x951 690x830"),
  landscape: sizes("568x320 667x375 800x360 844x390 915x412 956x440"),
  /** The same phones with the browser's own bars showing. */
  bars: sizes("360x560 375x548 390x664 412x732"),
  tablet: sizes("768x1024 820x1180"),
  webkit: sizes("320x568 375x667 390x844 402x874 440x956 466x678 669x951 667x375 844x390"),
  firefox: sizes("360x800 412x915 844x390"),
  old: sizes("360x800"),
  /** From the first responsive audit (qa/responsive-report.md). */
  widths: sizes("320x800 360x800 375x800 390x800 412x800 414x800 480x800 600x800 768x1024 820x1024 912x1024 1024x1024 1180x1024 1280x1024 1366x900 1440x900 1536x900 1920x900 2560x900"),
  desktop: sizes("1366x768 1920x1080"),
};
SIZES.phones = [...SIZES.portrait, ...SIZES.foldable, ...SIZES.landscape, ...SIZES.bars, ...SIZES.tablet];
export const parseSizes = (arg) => arg.split(",").flatMap((s) => SIZES[s] ?? (/^\d+$/.test(s) ? [{ name: s, width: Number(s), height: 800 }] : sizes(s)));

const COUNTERS = /\/api\/(achievements|blog)\/[^/]+\/(congrats|clap)$/;
/**
 * The local site reads the production database, so nothing a test does may reach it: the congrats
 * counters get a made-up answer, and every other write (forms, server actions) is stopped.
 * `blocked` collects what was stopped.
 */
export async function guardWrites(context, blocked = []) {
  await context.route((url) => /^(localhost|127\.0\.0\.1)$/.test(url.hostname) || /supabase\.co$/.test(url.hostname), async (route) => {
    const request = route.request();
    const method = request.method();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") return route.fallback();
    const { pathname } = new URL(request.url());
    if (COUNTERS.test(pathname)) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: 7 }) });
    if (pathname === "/api/csp-report") return route.fulfill({ status: 204, body: "" });
    blocked.push(`${method} ${pathname}`);
    return route.abort();
  });
  return blocked;
}

/** Photos come from the public bucket; one copy per run is enough. */
const photos = new Map();
export async function cachePhotos(context) {
  await context.route((url) => /(^|\.)(nsusc\.org|r2\.dev)$/.test(url.hostname), async (route) => {
    const url = route.request().url();
    if (route.request().method() !== "GET" || route.request().headers().range) return route.fallback();
    if (!photos.has(url)) {
      photos.set(url, route.fetch({ timeout: 60_000 }).then(async (r) => ({ status: r.status(), headers: r.headers(), body: await r.body() })).catch(() => null));
    }
    const hit = await photos.get(url);
    if (!hit) {
      photos.delete(url);
      return route.fallback().catch(() => {});
    }
    return route.fulfill(hit).catch(() => {});
  });
}

/**
 * Pretends to be an older browser: rewrites the CSS files so that features it doesn't have are
 * unknown words, which any browser skips (the whole rule for :has(), @supports turns false).
 * A stand-in for browsers in package.json's list that can't be run here; not a test on them.
 */
const DROP = {
  has: [/:has\(/g, ":x-has("],
  container: [/@container/g, "@x-container"],
  cq: [/(\d)(cqw|cqh|cqi|cqmin|cqmax)\b/g, "$1x$2"],
  dvh: [/(\d)(dvh|svh|lvh)\b/g, "$1x$2"],
  colorMix: [/color-mix\(/g, "x-color-mix("],
  clip: [/(overflow(?:-[xy])?:\s*)clip/g, "$1x-clip"],
  // translate: / rotate: / scale: on their own (not transform)
  transforms: [/([;{])(translate|rotate|scale):/g, "$1x-$2:"],
  textWrap: [/text-wrap:/g, "x-text-wrap:"],
};
export const OLD_BROWSERS = {
  samsung18: ["has", "container", "cq", "dvh", "colorMix", "transforms", "textWrap"],
  ios15: ["has", "container", "cq", "dvh", "colorMix", "clip", "textWrap"],
};
export async function pretend(context, browser) {
  await context.route((url) => url.pathname.endsWith(".css"), async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    for (const feature of OLD_BROWSERS[browser]) body = body.replace(...DROP[feature]);
    await route.fulfill({ response, body });
  });
}
