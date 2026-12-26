import { defineConfig, devices } from "@playwright/test";

// The browser suite (qa/e2e), against a production build of the site.
//
//   responsive.spec.ts   every page: sideways scroll, cut text, tap targets, accessibility, focus.
//                        Animations are off (reduced motion), so nothing moves while it measures.
//   phone.*.spec.ts      a thumb on a phone, animations on: every pop-up, swiping, shared links,
//                        the keyboard, the back button.
//
// `npx playwright test` runs the short set that pull requests run. QA_FULL=1 runs every size and
// engine. No test writes anything: the local site reads the production database, so writes are
// stopped or answered with made-up data (qa/site.mjs).
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const FULL = process.env.QA_FULL === "1";

const ENGINES = {
  chromium: devices["Desktop Chrome"],
  firefox: devices["Desktop Firefox"],
  webkit: devices["Desktop Safari"],
};
type Engine = keyof typeof ENGINES;
type Size = { name: string; width: number; height: number; touch: boolean };
const size = (name: string, width: number, height: number, touch = true): Size => ({ name, width, height, touch });

const PAGE_SIZES = {
  "344": size("344", 344, 882), // the narrowest fold phone, closed
  "360": size("360", 360, 800),
  "390": size("390", 390, 844),
  "440": size("440", 440, 956), // the widest iPhone
  "466": size("466", 466, 678), // a flip phone's wide screen
  "768": size("768", 768, 1024),
  "667x375": size("667x375", 667, 375), // phones held sideways
  "844x390": size("844x390", 844, 390),
  "1366": size("1366", 1366, 768, false),
  "1920": size("1920", 1920, 1080, false),
};
type PageSize = keyof typeof PAGE_SIZES;
const SHORT_PAGES: [Engine, PageSize[]][] = [
  ["chromium", ["344", "360", "440", "466", "844x390", "1366"]],
  ["webkit", ["390", "1366"]],
  ["firefox", ["360"]],
];
const FULL_PAGES: [Engine, PageSize[]][] = (Object.keys(ENGINES) as Engine[]).map((engine) => [engine, Object.keys(PAGE_SIZES) as PageSize[]]);
// Full-page screenshots, compared before and after a change: one phone, one iPhone, one laptop.
const VISUAL = ["chromium-360", "webkit-390", "chromium-1366"];

const PHONE_SIZES = [size("360x640", 360, 640), size("390x844", 390, 844), size("844x390", 844, 390)];
const SHORT_PHONES = ["chromium-390x844", "chromium-844x390", "webkit-390x844"];

const pageProjects = (FULL ? FULL_PAGES : SHORT_PAGES).flatMap(([engine, sizes]) =>
  sizes.map((key) => {
    const s = PAGE_SIZES[key];
    const name = `${engine}-${s.name}`;
    return {
      name,
      testMatch: /responsive\.spec\.ts/,
      use: {
        ...ENGINES[engine],
        browserName: engine,
        reducedMotion: "reduce" as const,
        viewport: { width: s.width, height: s.height },
        // Firefox has no mobile emulation; its phone sizes still check the layout.
        hasTouch: s.touch && engine !== "firefox",
        isMobile: s.touch && engine === "chromium",
      },
      metadata: { touch: s.touch, visual: VISUAL.includes(name) },
    };
  }),
);

const phoneProjects = (["chromium", "webkit"] as const)
  .flatMap((engine) => PHONE_SIZES.map((s) => ({ engine, s, id: `${engine}-${s.name}` })))
  .filter(({ id }) => FULL || SHORT_PHONES.includes(id))
  .map(({ engine, s, id }) => ({
    name: `phone-${id}`,
    testMatch: /phone\..+\.spec\.ts/,
    use: {
      browserName: engine,
      reducedMotion: "no-preference" as const,
      viewport: { width: s.width, height: s.height },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    },
    metadata: { touch: true },
  }));

// Phones and tablets people in Bangladesh use (full run only).
const PRESETS = { "pixel-7": "Pixel 7", "galaxy-s9": "Galaxy S9+", "iphone-se": "iPhone SE", "iphone-15": "iPhone 15", "ipad-mini": "iPad Mini" };
const presetProjects = Object.entries(PRESETS).map(([name, device]) => ({
  name,
  testMatch: /responsive\.spec\.ts/,
  use: { ...devices[device], reducedMotion: "reduce" as const },
  metadata: { touch: true },
}));

export default defineConfig({
  testDir: "qa/e2e",
  timeout: 120_000,
  expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" } },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : 2,
  reporter: process.env.CI ? [["html", { open: "never" }], ["github"]] : [["list"]],
  snapshotPathTemplate: "qa/e2e/__screenshots__/{projectName}/{arg}{ext}",
  use: { baseURL: BASE, trace: "retain-on-failure" },
  projects: [...pageProjects, ...phoneProjects, ...(FULL ? presetProjects : [])],
  // A site already running at BASE_URL is used as it is (make sure it is a production build).
  // SITE_RUNNING=1 never builds: if nothing answers at BASE_URL, the tests fail.
  webServer: process.env.SITE_RUNNING === "1" ? undefined : { command: "npm run build && npm run start", url: BASE, timeout: 600_000, reuseExistingServer: !process.env.CI },
});
