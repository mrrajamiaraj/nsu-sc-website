import type { Locator, Page } from "@playwright/test";
import { center, expect, open, swipe, test } from "./fixtures";

// What a thumb does outside the pop-ups: scrolling with a finger that starts on something
// draggable, swiping carousels, links people share, links that leave the site, the contact form.

const vis = (l: Locator) => l.filter({ visible: true }).first();

/* ---- The page must always scroll, wherever the finger lands ---- */

const STARTS: [name: string, path: string, target: (page: Page) => Locator][] = [
  ["home: hero", "/", (p) => p.locator("h1")],
  ["home: clock", "/", (p) => p.locator("[class*=clock_box]")],
  ["home: squads carousel", "/", (p) => p.locator("a[href^='/teams']").filter({ has: p.locator("img") })],
  ["home: poster stack", "/", (p) => p.locator(".touch-pan-y")],
  ["home: Gazette", "/", (p) => p.locator("#gazette-heading")],
  ["home: championship banners", "/", (p) => p.getByRole("button", { name: /^2026, Futsal/ })],
  ["events: calendar", "/events", (p) => p.getByRole("button", { name: /^NSU Chess & Carrom 2026/ })],
  ["events: poster wall", "/events", (p) => p.locator("a[href^='/events/']").filter({ has: p.locator("img") })],
  ["season: gallery", "/events/ncc/2026", (p) => p.getByRole("button", { name: /Open photo 1 of/ })],
  ["season: roll of honour", "/events/ncc/2026", (p) => p.locator("table")],
  ["teams: orbit", "/teams", (p) => p.locator("section[aria-labelledby=squads-heading] a, section[aria-labelledby=squads-heading] button")],
  ["teams: team photo", "/teams", (p) => p.locator(".touch-pan-y")],
  ["squad: formation", "/teams/football-men", (p) => p.locator("button", { hasText: "MIRAJ" })],
  ["achievements: banners", "/achievements", (p) => p.locator("button").filter({ hasText: /best player/i })],
  ["achievements: year slider", "/achievements", (p) => p.getByRole("button", { name: /all years/i })],
  ["report: poster", "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026", (p) => p.locator(".touch-pan-y")],
  ["about: kit room", "/about", (p) => p.locator("[class*=kit] button, [class*=kit_]").first()],
  ["about: reel", "/about", (p) => p.getByRole("button", { name: /^FRAME 02/ })],
  ["members: card deck", "/members", (p) => p.getByRole("button", { name: /^Open .*card/ })],
  ["members: card", "/members", (p) => p.locator("[data-slug]")],
  ["alumni: relay track", "/alumni", (p) => p.locator("[data-relay-leg], ul[aria-label=Panel] button")],
  ["contact: map", "/contact", (p) => p.locator("a[href*='maps'], a[href*='goo.gl']")],
];

for (const [name, path, target] of STARTS) {
  test(`${name}: a finger that starts here still scrolls the page`, async ({ page, problems, browserName }) => {
    await open(page, path);
    const el = vis(target(page));
    await el.waitFor({ timeout: 8000 }).catch(() => {});
    if (!(await el.count())) return void problems.push("not found");
    await center(el);
    const { height, width } = page.viewportSize()!;
    const r = (await el.boundingBox())!;
    const x = Math.min(width - 24, Math.max(24, r.x + r.width / 2));
    const y = Math.min(height - 60, Math.max(120, r.y + r.height / 2));
    // What the browser allows a finger to do here: every layer up to the page must allow pan-y.
    const blocker = await page.evaluate(([px, py]) => {
      for (let e = document.elementFromPoint(px, py); e; e = e.parentElement) {
        const t = getComputedStyle(e).touchAction;
        if (!/auto|manipulation|pan-y/.test(t)) return `${e.tagName.toLowerCase()}.${String(e.getAttribute("class") ?? "").slice(0, 60)} has touch-action ${t}, ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`;
      }
      return null;
    }, [x, y] as const);
    if (blocker) problems.push(blocker);
    if (browserName !== "chromium") return;
    const before = await page.evaluate(() => scrollY);
    await swipe(page, { x, y }, { y: -180 });
    const moved = (await page.evaluate(() => scrollY)) - before;
    if (moved < 100) problems.push(`a 180px swipe up from ${Math.round(x)},${Math.round(y)} moved the page ${Math.round(moved)}px`);
  });
}

/* ---- Sideways swipes ---- */

const SIDEWAYS: [name: string, path: string, target: (page: Page) => Locator, state: (page: Page, el: Locator) => Promise<unknown>][] = [
  ["home: squads carousel", "/", (p) => p.locator("a[href^='/teams']").filter({ has: p.locator("img") }), (_, el) => el.evaluate((e) => Math.round(e.getBoundingClientRect().left / 20))],
  ["home: championship banners", "/", (p) => p.getByRole("button", { name: /^2026, Futsal/ }), (_, el) => el.evaluate((e) => Math.round(e.getBoundingClientRect().left / 20))],
  ["home: poster stack", "/", (p) => p.locator(".touch-pan-y"), (p) => p.locator("[aria-current=true], [aria-pressed=true]").allTextContents()],
  ["season: roll of honour", "/events/ncc/2026", (p) => p.locator("table"), (_, el) => el.evaluate((e) => Math.round(e.getBoundingClientRect().left / 20))],
];
for (const [name, path, target, state] of SIDEWAYS) {
  test(`${name}: swipes sideways`, async ({ page, problems, browserName }) => {
    test.skip(browserName !== "chromium", "Playwright can't swipe in this engine");
    const { width, height } = page.viewportSize()!;
    test.skip(name === "home: poster stack" && width >= 768, "wide screens show the posters as a pile to click");
    await open(page, path);
    const el = vis(target(page));
    await center(el);
    const r = (await el.boundingBox())!;
    const by = Math.max(200, Math.round(width * 0.5)); // past half a card, so it snaps to the next
    const fits = await el.evaluate((e) => {
      for (let s = e.parentElement; s; s = s.parentElement) if (s.scrollWidth > s.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(s).overflowX)) return false;
      return true;
    });
    const before = JSON.stringify(await state(page, el));
    const y = Math.min(height - 60, Math.max(120, r.y + r.height / 2));
    await swipe(page, { x: Math.min(width - 40, Math.max(by + 20, r.x + r.width * 0.7)), y }, { x: -by });
    await page.waitForTimeout(700);
    if (JSON.stringify(await state(page, el)) === before && !(fits && name !== "home: poster stack")) problems.push(`a ${by}px swipe changed nothing`);
  });
}

/* ---- Links people share ---- */

const SHARED: [url: string, check: (page: Page) => Promise<string | null>][] = [
  ["/teams?sport=football&g=women", async (p) => ((await p.getByText(/football/i).filter({ visible: true }).count()) && (await p.locator("[aria-expanded=true]").filter({ hasText: /football/i }).count()) + (await p.locator("[aria-selected=true]").filter({ hasText: /football/i }).count()) ? null : "football isn't the open squad")],
  ["/teams/football-men?player=al-shahriar-miraj", dialogOpen],
  ["/members?member=md-sayedul-karim-sikder", dialogOpen],
  ["/members?person=md-sayedul-karim-sikder", dialogOpen],
  ["/achievements?type=title", async (p) => ((await p.locator("[aria-pressed=true], [aria-checked=true], [aria-selected=true]").filter({ visible: true }).filter({ hasText: /title/i }).count()) || (await p.locator("[aria-pressed=true][aria-label*='title' i], [aria-checked=true][aria-label*='title' i]").count()) ? null : "Titles isn't selected")],
  ["/achievements?sport=football&year=2024", async (p) => (await p.locator("[data-year]").evaluateAll((els) => { const years = els.map((e) => e.getAttribute("data-year")); return years.length && years.every((y) => y === "2024") ? null : `lists ${years.join(", ") || "nothing"} instead of 2024`; }))],
  ["/events?sport=badminton#archive-heading", async (p) => ((await p.getByRole("button", { name: /Filters.*1|badminton/i }).or(p.locator("[role=radio][aria-checked=true][aria-label=Badminton]")).filter({ visible: true }).count()) ? null : "the badminton filter isn't on")],
  ["/events?season=2025", async (p) => ((await p.getByText(/Season 2025/i).filter({ visible: true }).count()) ? null : "Season 2025 isn't shown")],
  ["/events?year=2026#archive-heading", async (p) => ((await p.locator("input[type=search], input[aria-label='Search events']").evaluateAll((els) => els.some((e) => (e as HTMLInputElement).value === "2026"))) ? null : "the archive isn't searched for 2026")],
  ["/blog?sport=futsal#archive", (p) => backIssues(p, /Filed under futsal/i, "sport=futsal")],
  ["/blog?cat=results#archive", (p) => backIssues(p, /^Results$/i, "cat=results")],
  ["/alumni?view=all", async (p) => ((await p.getByRole("searchbox").or(p.locator("input[type=search], input[placeholder*='earch']")).filter({ visible: true }).count()) ? null : "the directory isn't open")],
  ["/contact?topic=events#contact-form", (p) => topicIs(p, "events")],
  ["/contact?topic=trials&squad=Football%20Male#contact-form", (p) => topicIs(p, "trials")],
];
/** The blog's archive is filtered, says so, and keeps the filter in the address. */
async function backIssues(p: Page, label: RegExp, query: string) {
  if (!p.url().includes(query)) return `the filter is gone from the address: ${p.url()}`;
  const archive = p.locator("#archive");
  const on = (await archive.locator("[aria-pressed=true]").filter({ hasText: label }).count()) + (await archive.getByText(label).and(archive.locator("p")).count());
  return on ? null : "the archive isn't filtered";
}
async function topicIs(p: Page, topic: string) {
  const now = await p.locator("#contact-form input[name=topic]").inputValue();
  return now === topic ? null : `the form's topic is "${now}"`;
}
async function dialogOpen(p: Page) {
  return (await p.locator("[role=dialog]").filter({ visible: true }).count()) ? null : "the profile doesn't open";
}
for (const [url, check] of SHARED) {
  test(`shared link ${url}`, async ({ page, problems }) => {
    await open(page, url);
    await page.waitForTimeout(1200);
    // Filters from the address apply once the page's scripts run, which a slow phone takes a while to do.
    let wrong = await check(page);
    for (let i = 0; wrong && i < 12; i++) {
      await page.waitForTimeout(500);
      wrong = await check(page);
    }
    if (wrong) problems.push(wrong);
    const id = url.split("#")[1];
    if (id) {
      const top = await page.evaluate((x) => document.getElementById(x)?.getBoundingClientRect().top ?? null, id);
      const { height } = page.viewportSize()!;
      if (top === null) problems.push(`no #${id} on the page`);
      else if (top < 0 || top > height * 0.6) problems.push(`#${id} is at ${Math.round(top)}px, not in view`);
    }
  });
}

test("a story's topic and tag links open the filtered archive", async ({ page, problems }) => {
  const story = "/blog/mridul-futsal-league-bangladesh-2026";
  await open(page, story);
  const links = await page.locator("a[href*='/blog?']").evaluateAll((els) => Array.from(new Set(els.map((e) => e.getAttribute("href")!))));
  if (links.length < 2) problems.push(`only ${links.length} filter links on the story`);
  for (const href of links.slice(0, 4)) {
    if (!page.url().endsWith(story)) await open(page, story);
    await page.locator(`a[href="${href}"]`).filter({ visible: true }).first().click();
    await page.waitForURL(/\/blog(\?|#|$)/);
    await page.waitForTimeout(2000);
    const [key, value] = Array.from(new URL(href, page.url()).searchParams)[0];
    const label = key === "cat" ? value.replace(/-/g, " ") : value;
    const wrong = await backIssues(page, new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), `${key}=`);
    if (wrong) problems.push(`${href}: ${wrong}`);
  }
});

// WebKit dropped a smooth scroll that ran while the page was loading, about 1 time in 20, and left
// the reader partway down. The first jump is instant; links tapped on the page still scroll smoothly.
test("a page opened on a section jumps there, then scrolls smoothly", async ({ page, problems }) => {
  const behaviour = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  await page.goto("/blog#archive", { waitUntil: "domcontentloaded" });
  if ((await behaviour()) !== "auto") problems.push("the first jump is a smooth scroll");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1500);
  if ((await behaviour()) !== "smooth") problems.push("smooth scrolling isn't back after loading");
});

// On a slow phone the filter and the animation features arrive in the same moment. The years that
// don't match once stayed in the list for good then, in roughly one visit out of three.
test("a filtered achievements link lists only its year on a slow phone", async ({ page, problems, browserName }, info) => {
  test.skip(browserName !== "chromium", "only Chromium can slow the processor down");
  test.skip(info.project.name !== "phone-chromium-390x844", "one size is enough: this is about timing");
  test.setTimeout(120_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  for (let visit = 1; visit <= 8; visit++) {
    await page.goto("/achievements?sport=football&year=2024", { waitUntil: "load" });
    await expect(page.getByText(/^Showing 1 achievement/)).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(2500);
    const years = await page.locator("[data-year]").evaluateAll((els) => els.map((e) => e.getAttribute("data-year")));
    if (years.join() !== "2024") problems.push(`visit ${visit} lists ${years.join(", ") || "nothing"}`);
  }
});

/* ---- Links that leave the site are plain links ---- */

for (const path of ["/", "/events/ncc/2026", "/teams/football-men", "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026", "/members", "/alumni", "/blog/mridul-futsal-league-bangladesh-2026", "/contact"]) {
  test(`${path}: calls, mail, WhatsApp and maps are plain links`, async ({ page, problems }) => {
    await open(page, path);
    if (path === "/members") await page.locator("[data-slug]").filter({ visible: true }).first().click();
    if (path === "/alumni") await page.getByRole("button", { name: /Open profile/ }).filter({ visible: true }).first().click();
    await page.waitForTimeout(900);
    const bad = await page.evaluate(() => {
      const out: string[] = [];
      for (const a of document.querySelectorAll<HTMLAnchorElement>("a")) {
        const h = a.getAttribute("href");
        const n = (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 30);
        if (!h || h === "#" || /^javascript:/i.test(h)) out.push(`"${n}" has no address`);
        else if (h.startsWith("tel:") && !/^tel:\+?[\d-]{6,}$/.test(h)) out.push(`"${n}" has a phone link that may not dial`);
        else if (h.startsWith("mailto:") && !/^mailto:[^@\s]+@[^@\s]+\.[a-z]+/i.test(h)) out.push(`"${n}" has a broken mail link`);
        else if (/wa\.me/.test(h) && !/wa\.me\/(\d{8,15}(\?|$)|\?text=.)/.test(h)) out.push(`"${n}" has a broken WhatsApp link`);
        else if (/^https?:/.test(h) && a.target === "_blank" && !/noopener|noreferrer/.test(a.rel)) out.push(`"${n}" opens a tab without noopener`);
      }
      return out;
    });
    problems.push(...new Set(bad));
  });
}

/* ---- Contact form with the keyboard open ---- */

test("contact form: right keyboards, no zoom on focus, field and button stay reachable", async ({ page, problems }) => {
  const { width, height } = page.viewportSize()!;
  await open(page, "/contact?topic=events#contact-form");
  const fields = page.locator("form input:visible, form textarea:visible, form select:visible");
  const n = await fields.count();
  if (n < 2) problems.push(`only ${n} fields found`);
  // An on-screen keyboard leaves roughly this much of the page.
  await page.setViewportSize({ width, height: Math.round(height * (width > height ? 0.45 : 0.55)) });
  for (let i = 0; i < n; i++) {
    const f = fields.nth(i);
    const label = await f.evaluate((e) => e.getAttribute("aria-label") || (e as HTMLInputElement).labels?.[0]?.textContent?.trim() || (e as HTMLInputElement).placeholder || (e as HTMLInputElement).name);
    await f.evaluate((e) => (e as HTMLElement).focus());
    await page.waitForTimeout(400);
    const s = await f.evaluate((e) => {
      const r = e.getBoundingClientRect();
      const at = document.elementFromPoint(r.left + Math.min(40, r.width / 2), r.top + Math.min(r.height / 2, 14));
      return { size: parseFloat(getComputedStyle(e).fontSize), top: r.top, bottom: r.bottom, vh: innerHeight, over: at && at !== e && !e.contains(at) && !at.contains(e) ? `${at.tagName.toLowerCase()} "${(at.textContent || "").trim().slice(0, 24)}"` : null, type: (e as HTMLInputElement).type, mode: (e as HTMLInputElement).inputMode, auto: (e as HTMLInputElement).autocomplete };
    });
    if (s.size < 16) problems.push(`"${label}" is ${s.size}px: iPhones zoom in on focus`);
    if (s.top < 0 || s.top + 20 > s.vh) problems.push(`"${label}" is out of view when focused (${Math.round(s.top)} of ${s.vh})`);
    if (s.over) problems.push(`"${label}" is covered by ${s.over}`);
    if (/phone|number|whatsapp|01xxx|\+880/i.test(String(label)) && s.type !== "tel" && s.mode !== "tel" && s.mode !== "numeric") problems.push(`"${label}" doesn't ask for the phone keyboard (${s.type}/${s.mode})`);
    if (/mail/i.test(String(label)) && s.type !== "email" && s.mode !== "email") problems.push(`"${label}" doesn't ask for the mail keyboard`);
  }
  const send = page.getByRole("button", { name: /email app|send/i }).or(page.getByRole("link", { name: /email app/i })).filter({ visible: true }).first();
  await center(send);
  if (!(await send.evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }))) problems.push("the send button can't be tapped with the keyboard open");
});

/* ---- Down fast, up fast, and the back button ---- */

for (const path of ["/", "/events", "/achievements", "/members", "/blog"]) {
  test(`${path}: fast scroll leaves nothing blank, and Back returns to the same place`, async ({ page, problems }) => {
    await open(page, path);
    for (const y of [1e6, 0, 1e6, 0]) {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" as ScrollBehavior }), y);
      await page.waitForTimeout(250);
    }
    // Settle in the middle of the page, on a link to another page of the site.
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight * 0.5, behavior: "instant" as ScrollBehavior }));
    await page.waitForTimeout(1200);
    const blank = () => page.evaluate(() => {
      const mid = Array.from(document.querySelectorAll<HTMLElement>("main h2, main h3, main p, main img")).filter((e) => { const r = e.getBoundingClientRect(); return r.width > 20 && r.top > 90 && r.bottom < innerHeight; });
      const seen = (e: HTMLElement) => { for (let x: HTMLElement | null = e; x; x = x.parentElement) if (Number(getComputedStyle(x).opacity) < 0.05) return false; return true; };
      return { n: mid.length, gone: mid.filter((e) => !seen(e) && !e.closest("[aria-hidden=true]")).map((e) => (e.textContent || (e as HTMLImageElement).alt || e.tagName).trim().slice(0, 30)) };
    });
    // Sections fade in as they come into view, and a busy machine takes longer over it.
    let hidden = await blank();
    for (let i = 0; i < 4 && hidden.gone.length; i++) {
      await page.waitForTimeout(1000);
      hidden = await blank();
    }
    if (hidden.gone.length) problems.push(`invisible after a fast scroll: ${hidden.gone.slice(0, 4).join(" | ")}`);
    const links = page.locator("main a[href^='/']:not([href*='#']):not([href*='?']):visible"); // "?" links may jump on purpose
    const { height } = page.viewportSize()!;
    let from = -1;
    for (let i = 0; i < (await links.count()); i++) {
      const b = await links.nth(i).boundingBox();
      if (b && b.y > 150 && b.y + b.height < height - 80) { from = i; break; }
    }
    if (from < 0) { await center(links.first()); from = 0; }
    const link = links.nth(from);
    const y = await page.evaluate(() => scrollY);
    const name = (await link.textContent())?.trim().slice(0, 30);
    const top = (await link.boundingBox())!.y;
    const url = page.url();
    await link.evaluate((e) => (e as HTMLElement).click());
    await page.waitForURL((u) => u.toString() !== url, { timeout: 15000 });
    await page.waitForTimeout(1200);
    const start = await page.evaluate(() => scrollY);
    if (start > 5 && !page.url().includes("#")) problems.push(`the next page opens at ${Math.round(start)}px, not at its top`);
    await page.goBack();
    await page.waitForTimeout(1800);
    const back = await page.evaluate(() => scrollY);
    const again = await page.locator("main a[href^='/']:not([href*='#']):not([href*='?']):visible").nth(from).boundingBox();
    if (Math.abs(back - y) > 120 && Math.abs((again?.y ?? 1e6) - top) > 120) problems.push(`Back returned to ${Math.round(back)}px instead of ${Math.round(y)}px ("${name}" is ${Math.round((again?.y ?? 0) - top)}px off)`);
  });
}

/* ---- Small controls ---- */

test("theme switch: changes the theme, and it stays after a reload", async ({ page, problems }) => {
  await open(page, "/about");
  const theme = () => page.evaluate(() => document.documentElement.className + "|" + document.documentElement.dataset.theme);
  const before = await theme();
  const sw = vis(page.getByRole("switch").or(page.getByRole("button", { name: /theme|light|dark/i })));
  await center(sw);
  const r = (await sw.boundingBox())!;
  await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await page.waitForTimeout(900);
  const after = await theme();
  if (after === before) problems.push("tapping the switch changed nothing");
  await page.reload();
  await page.waitForTimeout(600);
  if ((await theme()) !== after) problems.push("the choice is lost after a reload");
});

test("achievement report: congrats counts, and Share works", async ({ page, problems, guard }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: async (d: ShareData) => void ((window as never as { __shared: unknown }).__shared = d) });
  });
  await open(page, "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026");
  const share = vis(page.getByRole("button", { name: /share/i }));
  await center(share);
  await share.tap();
  await page.waitForTimeout(600);
  const shared = await page.evaluate(() => (window as never as { __shared?: { url?: string } }).__shared ?? null);
  const menu = await page.getByRole("dialog").or(page.getByRole("menu")).filter({ visible: true }).count();
  if (!shared && !menu) problems.push("Share does nothing");
  await page.keyboard.press("Escape");
  const congrats = vis(page.getByRole("button", { name: /congrat|clap|cheer/i }));
  if (!(await congrats.count())) return void problems.push("no congrats button");
  await center(congrats);
  const text = await congrats.textContent();
  await congrats.tap();
  await page.waitForTimeout(1500);
  if ((await congrats.textContent()) === text && !guard.length) problems.push("the congrats button did nothing");
});
