import { defineConfig, devices } from "@playwright/test";

// Responsive and cross-browser suite (qa/e2e). Locally it uses the dev server on :3000 if it's
// running; in CI it builds and starts the site. Animations are off (reduced motion), so
// screenshots are stable.
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const VIEWPORTS = [
  { name: "360", width: 360, height: 800, touch: true },
  { name: "390", width: 390, height: 844, touch: true },
  { name: "768", width: 768, height: 1024, touch: true },
  { name: "1366", width: 1366, height: 768, touch: false },
  { name: "1920", width: 1920, height: 1080, touch: false },
];
const ENGINES = [
  { name: "chromium", device: devices["Desktop Chrome"] },
  { name: "firefox", device: devices["Desktop Firefox"] },
  { name: "webkit", device: devices["Desktop Safari"] },
];

export default defineConfig({
  testDir: "qa/e2e",
  timeout: 120_000,
  expect: { timeout: 15_000, toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" } },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 4 : 2,
  reporter: process.env.CI ? [["html", { open: "never" }], ["github"]] : [["list"]],
  snapshotPathTemplate: "qa/e2e/__screenshots__/{projectName}/{arg}{ext}",
  use: {
    baseURL: BASE,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [
    ...ENGINES.flatMap((engine) =>
      VIEWPORTS.map((v) => ({
        name: `${engine.name}-${v.name}`,
        use: {
          ...engine.device,
          viewport: { width: v.width, height: v.height },
          // Firefox has no mobile emulation; touch still matters for the tap-target checks.
          hasTouch: v.touch && engine.name !== "firefox",
          isMobile: v.touch && engine.name === "chromium",
        },
        metadata: { touch: v.touch },
      })),
    ),
    // Device presets: phones and tablets people in Bangladesh use.
    { name: "pixel-7", use: { ...devices["Pixel 7"] }, metadata: { touch: true } },
    { name: "galaxy-s9", use: { ...devices["Galaxy S9+"] }, metadata: { touch: true } },
    { name: "iphone-se", use: { ...devices["iPhone SE"] }, metadata: { touch: true } },
    { name: "iphone-15", use: { ...devices["iPhone 15"] }, metadata: { touch: true } },
    { name: "ipad-mini", use: { ...devices["iPad Mini"] }, metadata: { touch: true } },
  ],
  webServer: process.env.CI
    ? { command: "npm run build && npm run start", url: BASE, timeout: 600_000, reuseExistingServer: false }
    : { command: "npm run dev", url: BASE, timeout: 180_000, reuseExistingServer: true },
});
