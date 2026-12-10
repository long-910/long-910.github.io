import { defineConfig, devices } from "@playwright/test";

// End-to-end tests against the built site (run `npm run build` first).
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4322", trace: "off" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: {
    command: "npx astro preview --port 4322 --ignore-lock",
    url: "http://localhost:4322/",
    reuseExistingServer: !process.env.CI,
  },
});
